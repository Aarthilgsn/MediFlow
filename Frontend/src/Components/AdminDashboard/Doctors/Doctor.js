
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Doctor.css';
import Navbar from '../../NavBar/navbar';
const token = sessionStorage.getItem('token');


const Doctor = () => {
    const [doctors, setDoctors] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredDoctors, setFilteredDoctors] = useState([]);

    // State for inline messages and loading
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [doctorToDelete, setDoctorToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {

            const response = await axios.get("https://localhost:7283/ViewAllDoctors", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setDoctors(response.data);
            setFilteredDoctors(response.data);
        } catch (error) {
            console.error('Error fetching doctors:', error);
        }
    };
    
    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);
        if (query === '') {
            setFilteredDoctors(doctors);
        } else {
            const filtered = doctors.filter(doctor => doctor.doctorId.toString().includes(query) || doctor.doctorName.toLowerCase().includes(query));
            setFilteredDoctors(filtered);
        }
    };
    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    };

    const handleDeleteClick = (doctorId) => {
        setDoctorToDelete(doctorId);
        setShowDeleteConfirm(true);
        clearMessages();
    };

    const handleDeleteConfirm = async () => {
        if (!doctorToDelete) return;

        setIsDeleting(true);
        setShowDeleteConfirm(false);

        try {
            const token = sessionStorage.getItem('token');
            await axios.delete(`https://localhost:7283/DeleteDoctor?id=${doctorToDelete}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setSuccessMessage("Doctor deleted successfully!");
            setIsDeleting(false);
            fetchDoctors();

            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMessage("");
            }, 3000);

        } catch (error) {
            console.error('Error deleting doctor:', error);
            setIsDeleting(false);
            setErrorMessage(
                error.response?.data?.message ||
                "Failed to delete doctor. Please try again."
            );
        }

        setDoctorToDelete(null);
    };

    const handleDeleteCancel = () => {
        setShowDeleteConfirm(false);
        setDoctorToDelete(null);
    };

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <Navbar />

            {/* Main Content Section */}
            <div className="flex-grow-1 doctors-main-section">
                <div className="container py-5">
                    {/* Header Section */}
                    <div className="row mb-5">
                        <div className="col-12 text-center">
                            <div className="doctors-header-icon mb-3">
                                <i className="fas fa-user-doctor"></i>
                            </div>
                            <h1 className="display-4 fw-bold text-primary mb-3">Doctor Management</h1>
                            <p className="lead text-muted">Manage healthcare professionals and their information</p>
                            <div className="header-divider mx-auto"></div>
                        </div>
                    </div>

                    {/* Search and Add Section */}
                    <div className="row mb-4">
                        <div className="col-12">
                            <div className="card border-0 shadow-sm search-card">
                                <div className="card-body p-4">
                                    <div className="row g-3 align-items-end">
                                        {/* Search Input */}
                                        <div className="col-lg-8 col-md-7">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-search text-primary me-2"></i>
                                                Search Doctors
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control form-control-lg border-0 shadow-sm"
                                                placeholder="Search by Doctor ID or Name"
                                                value={searchQuery}
                                                onChange={handleSearch}
                                            />
                                        </div>

                                        {/* Add Doctor Button */}
                                        <div className="col-lg-4 col-md-5">
                                            <Link
                                                to="/addDoctor"
                                                className="btn btn-primary btn-lg rounded-pill px-4 w-100 add-doctor-btn"
                                            >
                                                <i className="fas fa-plus me-2"></i>
                                                Add New Doctor
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {successMessage && (
                        <div className="row mb-4">
                            <div className="col-12">
                                <div className="alert border-0 rounded-3"
                                     style={{
                                         background: 'linear-gradient(135deg, rgba(40, 167, 69, 0.1) 0%, rgba(40, 167, 69, 0.05) 100%)',
                                         borderLeft: '4px solid #28a745'
                                     }}>
                                    <div className="d-flex align-items-center">
                                        <div className="me-3">
                                            <div className="d-flex align-items-center justify-content-center rounded-circle"
                                                 style={{
                                                     width: '50px',
                                                     height: '50px',
                                                     background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)'
                                                 }}>
                                                <i className="fas fa-check-circle text-white fs-4"></i>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="alert-heading mb-1 fw-bold text-success">
                                                <i className="fas fa-user-doctor me-2"></i>
                                                Success!
                                            </h6>
                                            <p className="mb-0 text-success">{successMessage}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {errorMessage && (
                        <div className="row mb-4">
                            <div className="col-12">
                                <div className="alert border-0 rounded-3"
                                     style={{
                                         background: 'linear-gradient(135deg, rgba(220, 53, 69, 0.1) 0%, rgba(220, 53, 69, 0.05) 100%)',
                                         borderLeft: '4px solid #dc3545'
                                     }}>
                                    <div className="d-flex align-items-center">
                                        <div className="me-3">
                                            <div className="d-flex align-items-center justify-content-center rounded-circle"
                                                 style={{
                                                     width: '50px',
                                                     height: '50px',
                                                     background: 'linear-gradient(135deg, #dc3545 0%, #e74c3c 100%)'
                                                 }}>
                                                <i className="fas fa-exclamation-triangle text-white fs-4"></i>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="alert-heading mb-1 fw-bold text-danger">
                                                <i className="fas fa-times-circle me-2"></i>
                                                Error!
                                            </h6>
                                            <p className="mb-0 text-danger">{errorMessage}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Delete Confirmation Modal */}
                    {showDeleteConfirm && (
                        <div className="row mb-4">
                            <div className="col-12">
                                <div className="alert border-0 rounded-3"
                                     style={{
                                         background: 'linear-gradient(135deg, rgba(255, 193, 7, 0.1) 0%, rgba(255, 193, 7, 0.05) 100%)',
                                         borderLeft: '4px solid #ffc107'
                                     }}>
                                    <div className="d-flex align-items-center">
                                        <div className="me-3">
                                            <div className="d-flex align-items-center justify-content-center rounded-circle"
                                                 style={{
                                                     width: '50px',
                                                     height: '50px',
                                                     background: 'linear-gradient(135deg, #ffc107 0%, #fd7e14 100%)'
                                                 }}>
                                                <i className="fas fa-question-circle text-white fs-4"></i>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="alert-heading mb-1 fw-bold text-warning">
                                                <i className="fas fa-trash me-2"></i>
                                                Confirm Deletion
                                            </h6>
                                            <p className="mb-3 text-warning">Are you sure you want to delete this doctor? This action cannot be undone.</p>
                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={handleDeleteConfirm}
                                                    disabled={isDeleting}
                                                >
                                                    {isDeleting ? (
                                                        <>
                                                            <div className="spinner-border spinner-border-sm me-2" role="status">
                                                                <span className="visually-hidden">Loading...</span>
                                                            </div>
                                                            Deleting...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="fas fa-trash me-2"></i>
                                                            Yes, Delete
                                                        </>
                                                    )}
                                                </button>
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={handleDeleteCancel}
                                                    disabled={isDeleting}
                                                >
                                                    <i className="fas fa-times me-2"></i>
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Doctors Grid */}
                    <div className="row">
                        {filteredDoctors.length > 0 ? (
                            filteredDoctors.map(doctor => (
                                <div key={doctor.doctorId} className="col-lg-4 col-md-6 mb-4">
                                    <div className="card border-0 shadow-sm doctor-card h-100">
                                        <div className="card-body p-4">
                                            {/* Doctor Header */}
                                            <div className="text-center mb-3">
                                                <div className="doctor-avatar mx-auto mb-3">
                                                    <i className="fas fa-user-md"></i>
                                                </div>
                                                <h5 className="card-title fw-bold text-primary mb-1">{doctor.doctorName}</h5>
                                                <p className="text-muted small mb-0">ID: {doctor.doctorId}</p>
                                            </div>

                                            {/* Doctor Details */}
                                            <div className="doctor-details mb-4">
                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-stethoscope text-primary me-2"></i>
                                                    <span className="fw-semibold">Speciality:</span>
                                                    <span className="ms-1">{doctor.speciality}</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-calendar-alt text-primary me-2"></i>
                                                    <span className="fw-semibold">Experience:</span>
                                                    <span className="ms-1">{doctor.experience} years</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-graduation-cap text-primary me-2"></i>
                                                    <span className="fw-semibold">Qualification:</span>
                                                    <span className="ms-1">{doctor.qualification}</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-briefcase text-primary me-2"></i>
                                                    <span className="fw-semibold">Designation:</span>
                                                    <span className="ms-1">{doctor.designation}</span>
                                                </div>

                                                <div className="detail-item mb-3">
                                                    <i className="fas fa-user text-primary me-2"></i>
                                                    <span className="fw-semibold">Username:</span>
                                                    <span className="ms-1">{doctor.username}</span>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="d-flex gap-2 mt-auto">
                                                <Link
                                                    to={`/updateDoctor/${doctor.doctorId}`}
                                                    className="btn btn-outline-primary btn-sm rounded-pill flex-fill update-btn"
                                                >
                                                    <i className="fas fa-edit me-1"></i>
                                                    Update
                                                </Link>
                                                <button
                                                    className="btn btn-outline-danger btn-sm rounded-pill flex-fill delete-btn"
                                                    onClick={() => handleDeleteClick(doctor.doctorId)}
                                                >
                                                    <i className="fas fa-trash me-1"></i>
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-12">
                                <div className="text-center py-5">
                                    <div className="no-doctors-icon mb-3">
                                        <i className="fas fa-user-md-slash"></i>
                                    </div>
                                    <h4 className="text-muted">No Doctors Found</h4>
                                    <p className="text-muted">Try adjusting your search criteria</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Doctor;