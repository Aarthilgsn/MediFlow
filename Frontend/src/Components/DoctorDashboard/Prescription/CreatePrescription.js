import React, { useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import './CreatePrescription.css';
import Navbar from '../../NavBar/navbar-doctor';

const token = sessionStorage.getItem('token');


const CreatePrescription = () => {
    const { recordId, doctorId } = useParams();
    const navigate = useNavigate();
    const [medicine, setMedicine] = useState('');
    const [instructions, setInstructions] = useState('');
    const [dosage, setDosage] = useState('');

    // State for inline messages and loading
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Clear previous messages and set loading state
        clearMessages();
        setIsSubmitting(true);

        try {
            const response = await axios.post(`https://localhost:7283/api/Prescription/AddPrescription`, {
                recordId,
                medicine,
                instructions,
                dosage
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log('Prescription created successfully:', response.data);
            setSuccessMessage("Prescription Created Successfully! Redirecting to medical history...");
            setIsSubmitting(false);

            // Redirect after showing success message for 3 seconds
            setTimeout(() => {
                navigate(`/medicalhistory/${doctorId}`);
            }, 3000);

        } catch (error) {
            console.error('Error creating prescription:', error);
            setIsSubmitting(false);
            setErrorMessage(
                error.response?.data?.message ||
                "Error in Creating Prescription. Please check all fields and try again."
            );
        }
    };

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <Navbar />

            {/* Main Content */}
            <main className="flex-grow-1 d-flex align-items-center pt-5">
                <div className="container py-5">
                    <div className="row justify-content-center">
                        <div className="col-lg-8 col-xl-6">

                            {/* Page Header */}
                            <div className="text-center mb-5">
                                <div className="page-icon mx-auto mb-4">
                                    <i className="fas fa-prescription-bottle"></i>
                                </div>
                                <h1 className="display-5 fw-bold text-gradient mb-3">
                                    Create Prescription
                                </h1>
                                <p className="lead text-muted mb-0">
                                    Add a new prescription for the medical record
                                </p>
                                <div className="page-divider mx-auto mt-3"></div>
                            </div>

                            {/* Prescription Form Card */}
                            <div className="prescription-form-card">
                                <div className="card-header">
                                    <div className="d-flex align-items-center">
                                        <div className="header-icon me-3">
                                            <i className="fas fa-plus-circle"></i>
                                        </div>
                                        <div>
                                            <h4 className="mb-0 fw-semibold">New Prescription</h4>
                                            <small className="text-muted">Record ID: {recordId}</small>
                                        </div>
                                    </div>
                                </div>

                                <div className="card-body">
                                    {/* Success Message */}
                                    {successMessage && (
                                        <div className="alert border-0 rounded-3 mb-4"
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
                                                        <i className="fas fa-prescription-bottle me-2"></i>
                                                        Success!
                                                    </h6>
                                                    <p className="mb-0 text-success">{successMessage}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Error Message */}
                                    {errorMessage && (
                                        <div className="alert border-0 rounded-3 mb-4"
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
                                    )}

                                    <form onSubmit={handleSubmit}>
                                        <div className="row g-4">

                                            {/* Medicine Field */}
                                            <div className="col-12">
                                                <div className="form-floating">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        id="medicine"
                                                        value={medicine}
                                                        onChange={(e) => {
                                                            setMedicine(e.target.value);
                                                            clearMessages();
                                                        }}
                                                        placeholder="Enter medicine name"
                                                        required
                                                    />
                                                    <label htmlFor="medicine">
                                                        <i className="fas fa-tablets text-primary me-2"></i>
                                                        Medicine Name
                                                    </label>
                                                </div>
                                                <div className="form-text">
                                                    <i className="fas fa-info-circle me-1"></i>
                                                    Enter the complete medicine name with brand if applicable
                                                </div>
                                            </div>

                                            {/* Dosage Field */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        id="dosage"
                                                        value={dosage}
                                                        onChange={(e) => setDosage(e.target.value)}
                                                        placeholder="Enter dosage"
                                                        required
                                                    />
                                                    <label htmlFor="dosage">
                                                        <i className="fas fa-balance-scale text-success me-2"></i>
                                                        Dosage
                                                    </label>
                                                </div>
                                                <div className="form-text">
                                                    <i className="fas fa-info-circle me-1"></i>
                                                    e.g., 500mg, 2 tablets, 5ml
                                                </div>
                                            </div>

                                            {/* Instructions Field */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <textarea
                                                        className="form-control"
                                                        id="instructions"
                                                        value={instructions}
                                                        onChange={(e) => setInstructions(e.target.value)}
                                                        placeholder="Enter instructions"
                                                        style={{height: '100px'}}
                                                        required
                                                    ></textarea>
                                                    <label htmlFor="instructions">
                                                        <i className="fas fa-clipboard-list text-info me-2"></i>
                                                        Instructions
                                                    </label>
                                                </div>
                                                <div className="form-text">
                                                    <i className="fas fa-info-circle me-1"></i>
                                                    Detailed usage instructions for the patient
                                                </div>
                                            </div>

                                        </div>

                                        {/* Submit Button */}
                                        <div className="text-center mt-4">
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="btn btn-primary btn-lg rounded-pill px-5 py-3"
                                                style={{
                                                    background: isSubmitting
                                                        ? 'linear-gradient(135deg, #6c757d 0%, #adb5bd 100%)'
                                                        : 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)',
                                                    border: 'none',
                                                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                                    transition: 'all 0.3s ease'
                                                }}
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <div className="spinner-border spinner-border-sm me-2" role="status">
                                                            <span className="visually-hidden">Loading...</span>
                                                        </div>
                                                        Creating Prescription...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fas fa-plus me-2"></i>
                                                        Create Prescription
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CreatePrescription;
