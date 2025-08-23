import React, { useState, useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import NotificationBadge from '../Common/NotificationCenter/NotificationBadge';
import './navbar.css';
import LogoutModal from '../Common/LogoutModal';
import axios from 'axios';

const Navbar = () => {
    const [showLinks, setShowLinks] = useState(false);
    const user = sessionStorage.getItem("user");
    const location = useLocation();
    const isDoctorDashboard = location.pathname.startsWith('/doctor-dashboard');
    const { doctorId } = useParams();
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const username = sessionStorage.getItem("username");
    const [doctorData, setDoctorData] = useState(null);
    const token = sessionStorage.getItem('token');

    const handleLogout = () => {
        setShowLogoutModal(true);
    };

    const handleLogoutConfirm = () => {
        setShowLogoutModal(false);
        // The modal will handle session clearing and redirect
    };

    const handleLogoutCancel = () => {
        setShowLogoutModal(false);
    };
    const toggleNavbar = () => {
        setShowLinks(!showLinks);
    };

    // Fetch doctor data for profile display
    useEffect(() => {
        const fetchDoctorData = async () => {
            if (doctorId && token) {
                try {
                    const response = await axios.get(`https://localhost:7283/ViewDoctorById?id=${doctorId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    setDoctorData(response.data);
                } catch (error) {
                    console.error('Error fetching doctor data:', error);
                }
            }
        };

        fetchDoctorData();
    }, [doctorId, token]);
    
    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-gradient shadow-lg fixed-top">
            <div className="container-fluid px-4">
                <Link className="navbar-brand fw-bold fs-3" to={`/doctor-dashboard/${doctorId}`}>
                    <i className="fas fa-user-md navbar-doctor-icon"></i>
                    <span className="navbar-brand-text">MediFlow</span>
                </Link>

                {/* Doctor Profile Info - Show on all pages except dashboard */}
                {!isDoctorDashboard && doctorData && (
                    <div className="doctor-profile-navbar d-none d-md-flex align-items-center">
                        <div className="doctor-avatar-small">
                            <i className="fas fa-user-md"></i>
                        </div>
                        <div className="doctor-info-small ms-2">
                            <div className="doctor-name-small">Dr. {doctorData.doctorName}</div>
                            <div className="doctor-id-small">ID: {doctorId}</div>
                        </div>
                    </div>
                )}

                {isDoctorDashboard ? (
                    <div className="navbar-nav ms-auto">
                        <button
                            className="btn btn-outline-light rounded-pill px-4 logout-btn"
                            onClick={handleLogout}
                        >
                            <i className="fas fa-sign-out-alt me-2"></i>
                            <strong>Logout</strong>
                        </button>
                    </div>
                ) : (
                    <>
                        <button
                            className="navbar-toggler border-0"
                            type="button"
                            onClick={toggleNavbar}
                            aria-controls="navbarNav"
                            aria-expanded={showLinks}
                            aria-label="Toggle navigation"
                        >
                            <span className="navbar-toggler-icon"></span>
                        </button>

                        <div className={`collapse navbar-collapse ${showLinks ? 'show' : ''}`} id="navbarNav">
                            <div className="navbar-nav ms-auto">
                                <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to={`/doctorappointment/${doctorId}`}>
                                    <i className="fas fa-calendar-check me-2"></i>
                                    View Appointments
                                </Link>
                                <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to={`/medicalhistory/${doctorId}`}>
                                    <i className="fas fa-file-medical me-2"></i>
                                    Medical History
                                </Link>
                                <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to={`/prescriptions/${doctorId}`}>
                                    <i className="fas fa-prescription-bottle me-2"></i>
                                    Prescriptions
                                </Link>
                                <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to={`/doctor-feedback/${doctorId}`}>
                                    <i className="fas fa-comments me-2"></i>
                                    Feedback
                                </Link>

                                {/* Notification Badge */}
                                <div className="nav-link px-3 py-2">
                                    <NotificationBadge
                                        userRole="Doctor"
                                        showDropdown={true}
                                        onNotificationClick={() => window.location.href = `/doctor-notification-center/${doctorId}`}
                                    />
                                </div>

                                <button
                                    className="btn btn-outline-light rounded-pill px-4 ms-2 logout-btn"
                                    onClick={handleLogout}
                                >
                                    <i className="fas fa-sign-out-alt me-2"></i>
                                    <strong>Logout</strong>
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Logout Confirmation Modal */}
            <LogoutModal
                isOpen={showLogoutModal}
                onConfirm={handleLogoutConfirm}
                onCancel={handleLogoutCancel}
                username={username}
            />
        </nav>
    );
};

export default Navbar;
