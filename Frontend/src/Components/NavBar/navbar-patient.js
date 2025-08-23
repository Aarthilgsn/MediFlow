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
    const isPatientDashboard = location.pathname.startsWith('/patient-dashboard');
    const { patientId } = useParams();
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const username = sessionStorage.getItem("username");
    const [patientData, setPatientData] = useState(null);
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

    // Fetch patient data for profile display
    useEffect(() => {
        const fetchPatientData = async () => {
            if (patientId && token) {
                try {
                    const response = await axios.get(`https://localhost:7283/ViewPatientById?id=${patientId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    setPatientData(response.data);
                } catch (error) {
                    console.error('Error fetching patient data:', error);
                }
            }
        };

        fetchPatientData();
    }, [patientId, token]);

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-gradient shadow-lg fixed-top">
            <div className="container-fluid px-4">
                <Link className="navbar-brand fw-bold fs-3" to={`/patient-dashboard/${patientId}`}>
                    <i className="fas fa-user-md navbar-doctor-icon"></i>
                    <span className="navbar-brand-text">MediFlow</span>
                </Link>

                {/* Patient Profile Info - Show on all pages except dashboard */}
                {!isPatientDashboard && patientData && (
                    <div className="patient-profile-navbar d-none d-md-flex align-items-center">
                        <div className="patient-avatar-small">
                            <i className="fas fa-user-injured"></i>
                        </div>
                        <div className="patient-info-small ms-2">
                            <div className="patient-name-small">{patientData.patientName}</div>
                            <div className="patient-id-small">ID: {patientId}</div>
                        </div>
                    </div>
                )}

                {isPatientDashboard ? (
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
                            <div className="navbar-nav ms-auto d-flex align-items-center">
                                {/* Navigation Links */}
                                <div className="d-flex flex-wrap align-items-center navbar-links-container">
                                    <Link className="nav-link px-2 py-2 rounded-pill nav-hover text-white me-1" to={`/doctors/${patientId}`}>
                                        <i className="fas fa-user-doctor me-1"></i>
                                        <span className="nav-text">Doctors</span>
                                    </Link>
                                    <Link className="nav-link px-2 py-2 rounded-pill nav-hover text-white me-1" to={`/appointments/${patientId}`}>
                                        <i className="fas fa-calendar-check me-1"></i>
                                        <span className="nav-text">Appointments</span>
                                    </Link>
                                    <Link className="nav-link px-2 py-2 rounded-pill nav-hover text-white me-1" to={`/medical-history/${patientId}`}>
                                        <i className="fas fa-file-medical me-1"></i>
                                        <span className="nav-text">Records</span>
                                    </Link>
                                    <Link className="nav-link px-2 py-2 rounded-pill nav-hover text-white me-1" to={`/prescription-inbox/${patientId}`}>
                                        <i className="fas fa-prescription-bottle-alt me-1"></i>
                                        <span className="nav-text">Prescriptions</span>
                                    </Link>
                                    <Link className="nav-link px-2 py-2 rounded-pill nav-hover text-white me-1" to={`/feedback/${patientId}`}>
                                        <i className="fas fa-star me-1"></i>
                                        <span className="nav-text">Feedback</span>
                                    </Link>
                                </div>

                                {/* Notification Badge */}
                                <div className="nav-notification-container me-2">
                                    <NotificationBadge
                                        userRole="Patient"
                                        showDropdown={true}
                                        onNotificationClick={() => window.location.href = `/notification-center/${patientId}`}
                                    />
                                </div>

                                {/* Logout Button */}
                                <div className="nav-logout-container">
                                    <button
                                        className="btn btn-outline-light rounded-pill px-3 py-2 logout-btn"
                                        onClick={handleLogout}
                                    >
                                        <i className="fas fa-sign-out-alt me-1"></i>
                                        <span className="logout-text">Logout</span>
                                    </button>
                                </div>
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
