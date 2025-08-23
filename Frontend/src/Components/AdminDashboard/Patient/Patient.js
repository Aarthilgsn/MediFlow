import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // Import Link component from react-router-dom
import axios from 'axios'; // Import axios for HTTP requests
import './Patient.css'; // Import CSS file for styling
import Navbar from '../../NavBar/navbar';
const token = sessionStorage.getItem('token');  // Get the user's token from session

const Patient = () => {
    const [patients, setPatients] = useState([]); // State to store patients data
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredPatients, setFilteredPatients] = useState([]);

    // State for inline messages and loading
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [patientToDelete, setPatientToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchPatients(); // Call fetchPatients() when component mounts
    }, []);

    // Function to fetch all patients from the server
    const fetchPatients = async () => {
        try {
            const response = await axios.get("https://localhost:7283/ViewAllPatients", // GET request to fetch patients
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

            setPatients(response.data); // Set patients state with the data received from the server
            setFilteredPatients(response.data); // for filtered data
        } catch (error) {
            console.error('Error fetching patients:', error); // Log error if request fails
        }
    };
    // function handles the search bar of patient
    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);
        if (query === '') {
            setFilteredPatients(patients);
        } else {
            const filtered = patients.filter(patient => patient.patientId.toString().includes(query) || patient.patientName.toLowerCase().includes(query));
            setFilteredPatients(filtered);
        }
    };


    // Function to handle deletion of a patient
    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    };

    const handleDeleteClick = (patientId) => {
        setPatientToDelete(patientId);
        setShowDeleteConfirm(true);
        clearMessages();
    };

    const handleDeleteConfirm = async () => {
        if (!patientToDelete) return;

        setIsDeleting(true);
        setShowDeleteConfirm(false);

        try {
            await axios.delete(`https://localhost:7283/DeletePatient?id=${patientToDelete}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setSuccessMessage("Patient deleted successfully!");
            setIsDeleting(false);
            fetchPatients();

            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMessage("");
            }, 3000);

        } catch (error) {
            console.error('Error deleting patient:', error);
            setIsDeleting(false);
            setErrorMessage(
                error.response?.data?.message ||
                "Failed to delete patient. Please try again."
            );
        }

        setPatientToDelete(null);
    };

    const handleDeleteCancel = () => {
        setShowDeleteConfirm(false);
        setPatientToDelete(null);
    };

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <Navbar />

            {/* Main Content Section */}
            <div className="flex-grow-1 patients-main-section">
                <div className="container py-5">
                    {/* Header Section */}
                    <div className="row mb-5">
                        <div className="col-12 text-center">
                            <div className="patients-header-icon mb-3">
                                <i className="fas fa-users"></i>
                            </div>
                            <h1 className="display-4 fw-bold text-primary mb-3">Patient Management</h1>
                            <p className="lead text-muted">Manage patient records and information</p>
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
                                                Search Patients
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control form-control-lg border-0 shadow-sm"
                                                placeholder="Search by Patient ID or Name"
                                                value={searchQuery}
                                                onChange={handleSearch}
                                            />
                                        </div>

                                        {/* Add Patient Button */}
                                        <div className="col-lg-4 col-md-5">
                                            <Link
                                                to="/addPatient"
                                                className="btn btn-primary btn-lg rounded-pill px-4 w-100 add-patient-btn"
                                            >
                                                <i className="fas fa-plus me-2"></i>
                                                Add New Patient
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
                                                <i className="fas fa-user-check me-2"></i>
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

                    {/* Delete Confirmation */}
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
                                                <i className="fas fa-user-times me-2"></i>
                                                Delete Patient
                                            </h6>
                                            <p className="mb-3 text-warning">Are you sure you want to delete this patient? This action cannot be undone.</p>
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

                    {/* Patients Grid */}
                    <div className="row">
                        {filteredPatients.length > 0 ? (
                            filteredPatients.map(patient => (
                                <div key={patient.patientId} className="col-lg-4 col-md-6 mb-4">
                                    <div className="card border-0 shadow-sm patient-card h-100">
                                        <div className="card-body p-4">
                                            {/* Patient Header */}
                                            <div className="text-center mb-3">
                                                <div className="patient-avatar mx-auto mb-3">
                                                    <i className="fas fa-user"></i>
                                                </div>
                                                <h5 className="card-title fw-bold text-primary mb-1">{patient.patientName}</h5>
                                                <p className="text-muted small mb-0">ID: {patient.patientId}</p>
                                            </div>

                                            {/* Patient Details */}
                                            <div className="patient-details mb-4">
                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-birthday-cake text-primary me-2"></i>
                                                    <span className="fw-semibold">Age:</span>
                                                    <span className="ms-1">{patient.age} years</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-venus-mars text-primary me-2"></i>
                                                    <span className="fw-semibold">Gender:</span>
                                                    <span className="ms-1">{patient.gender}</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-calendar text-primary me-2"></i>
                                                    <span className="fw-semibold">Date of Birth:</span>
                                                    <span className="ms-1">{new Date(patient.dateOfBirth).toLocaleDateString()}</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-phone text-primary me-2"></i>
                                                    <span className="fw-semibold">Contact:</span>
                                                    <span className="ms-1">{patient.contactNumber}</span>
                                                </div>

                                                <div className="detail-item mb-3">
                                                    <i className="fas fa-user-circle text-primary me-2"></i>
                                                    <span className="fw-semibold">Username:</span>
                                                    <span className="ms-1">{patient.username}</span>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="d-flex gap-2 mt-auto">
                                                <Link
                                                    to={`/updatePatient/${patient.patientId}`}
                                                    className="btn btn-outline-primary btn-sm rounded-pill flex-fill update-btn"
                                                >
                                                    <i className="fas fa-edit me-1"></i>
                                                    Update
                                                </Link>
                                                <button
                                                    className="btn btn-outline-danger btn-sm rounded-pill flex-fill delete-btn"
                                                    onClick={() => handleDeleteClick(patient.patientId)}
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
                                    <div className="no-patients-icon mb-3">
                                        <i className="fas fa-user-slash"></i>
                                    </div>
                                    <h4 className="text-muted">No Patients Found</h4>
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

export default Patient;
