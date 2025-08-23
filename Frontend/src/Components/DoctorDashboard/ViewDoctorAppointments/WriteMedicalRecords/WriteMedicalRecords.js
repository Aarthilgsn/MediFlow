import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../../NavBar/navbar-doctor';
import './WriteMedicalRecords.css';
const token = sessionStorage.getItem('token');

const GenerateMedicalRecords = () => {
    const [medicalRecord, setMedicalRecord] = useState({
        currentSymptoms: '',
        physicalExamination: '',
        treatmentPlan: '',
        recommendedTests: '',
        appointmentId: ''
    });

    const { appointmentId, doctorId } = useParams();
    const navigate = useNavigate();

    // State for inline messages and loading
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    

    useEffect(() => {
        setMedicalRecord(prevState => ({
            ...prevState,
            appointmentId: appointmentId
        }));
    }, [appointmentId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setMedicalRecord(prevState => ({
            ...prevState,
            [name]: value
        }));
        // Clear messages when user starts typing
        clearMessages();
    };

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
            await axios.post('https://localhost:7283/api/MedicalRecord/AddMedicalRecord', medicalRecord, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Update the status to "Completed" after successfully generating medical record
            await axios.put(`https://localhost:7283/StatusToCompleteAppointment?id=${appointmentId}`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setSuccessMessage('Medical record generated successfully! Redirecting to appointments...');
            setIsSubmitting(false);

            // Redirect after showing success message for 3 seconds
            setTimeout(() => {
                navigate(`/doctorappointment/${doctorId}`);
            }, 3000);

        } catch (error) {
            console.error('Error generating medical record:', error);
            setIsSubmitting(false);

            // Check if it's a duplicate record error
            if (error.response?.status === 400 || error.response?.data?.includes('already')) {
                setErrorMessage('The Medical Record for this Appointment is Already Generated!');

                // Still update the status to "Completed" for already generated records
                try {
                    await axios.put(`https://localhost:7283/StatusToCompleteAppointment?id=${appointmentId}`, {}, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });

                    // Redirect after showing error message for 3 seconds
                    setTimeout(() => {
                        navigate(`/doctorappointment/${doctorId}`);
                    }, 3000);
                } catch (statusError) {
                    console.error('Error updating appointment status:', statusError);
                }
            } else {
                setErrorMessage(
                    error.response?.data?.message ||
                    'Failed to generate medical record. Please check all fields and try again.'
                );
            }
        }
    };

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <Navbar />

            {/* Main Content */}
            <main className="flex-grow-1 d-flex align-items-center pt-5">
                <div className="container py-5">
                    <div className="row justify-content-center">
                        <div className="col-lg-10 col-xl-8">

                            {/* Page Header */}
                            <div className="text-center mb-5">
                                <div className="page-icon mx-auto mb-4">
                                    <i className="fas fa-file-medical-alt"></i>
                                </div>
                                <h1 className="display-5 fw-bold text-gradient mb-3">
                                    Generate Medical Record
                                </h1>
                                <p className="lead text-muted mb-0">
                                    Create comprehensive medical record for appointment #{appointmentId}
                                </p>
                                <div className="page-divider mx-auto mt-3"></div>
                            </div>

                            {/* Medical Record Form Card */}
                            <div className="medical-record-form-card">
                                <div className="card-header">
                                    <div className="d-flex align-items-center">
                                        <div className="header-icon me-3">
                                            <i className="fas fa-plus-circle"></i>
                                        </div>
                                        <div>
                                            <h4 className="mb-0 fw-semibold">New Medical Record</h4>
                                            <small className="text-muted">Appointment ID: {appointmentId}</small>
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
                                                        <i className="fas fa-thumbs-up me-2"></i>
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

                                            {/* Appointment ID (Read-only) */}
                                            <div className="col-12">
                                                <div className="form-floating">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        id="appointmentId"
                                                        name="appointmentId"
                                                        value={medicalRecord.appointmentId}
                                                        readOnly
                                                    />
                                                    <label htmlFor="appointmentId">
                                                        <i className="fas fa-hashtag text-muted me-2"></i>
                                                        Appointment ID
                                                    </label>
                                                </div>
                                                <div className="form-text">
                                                    <i className="fas fa-info-circle me-1"></i>
                                                    This field is automatically populated and cannot be changed
                                                </div>
                                            </div>

                                            {/* Current Symptoms */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <textarea
                                                        className="form-control"
                                                        id="currentSymptoms"
                                                        name="currentSymptoms"
                                                        value={medicalRecord.currentSymptoms}
                                                        onChange={handleChange}
                                                        placeholder="Enter current symptoms"
                                                        style={{height: '120px'}}
                                                        required
                                                    ></textarea>
                                                    <label htmlFor="currentSymptoms">
                                                        <i className="fas fa-stethoscope text-danger me-2"></i>
                                                        Current Symptoms
                                                    </label>
                                                </div>
                                                <div className="form-text">
                                                    <i className="fas fa-info-circle me-1"></i>
                                                    Describe the patient's current symptoms in detail
                                                </div>
                                            </div>

                                            {/* Physical Examination */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <textarea
                                                        className="form-control"
                                                        id="physicalExamination"
                                                        name="physicalExamination"
                                                        value={medicalRecord.physicalExamination}
                                                        onChange={handleChange}
                                                        placeholder="Enter physical examination findings"
                                                        style={{height: '120px'}}
                                                        required
                                                    ></textarea>
                                                    <label htmlFor="physicalExamination">
                                                        <i className="fas fa-search text-info me-2"></i>
                                                        Physical Examination
                                                    </label>
                                                </div>
                                                <div className="form-text">
                                                    <i className="fas fa-info-circle me-1"></i>
                                                    Record findings from the physical examination
                                                </div>
                                            </div>

                                            {/* Treatment Plan */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <textarea
                                                        className="form-control"
                                                        id="treatmentPlan"
                                                        name="treatmentPlan"
                                                        value={medicalRecord.treatmentPlan}
                                                        onChange={handleChange}
                                                        placeholder="Enter treatment plan"
                                                        style={{height: '120px'}}
                                                        required
                                                    ></textarea>
                                                    <label htmlFor="treatmentPlan">
                                                        <i className="fas fa-clipboard-list text-success me-2"></i>
                                                        Treatment Plan
                                                    </label>
                                                </div>
                                                <div className="form-text">
                                                    <i className="fas fa-info-circle me-1"></i>
                                                    Outline the recommended treatment approach
                                                </div>
                                            </div>

                                            {/* Recommended Tests */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <textarea
                                                        className="form-control"
                                                        id="recommendedTests"
                                                        name="recommendedTests"
                                                        value={medicalRecord.recommendedTests}
                                                        onChange={handleChange}
                                                        placeholder="Enter recommended tests"
                                                        style={{height: '120px'}}
                                                        required
                                                    ></textarea>
                                                    <label htmlFor="recommendedTests">
                                                        <i className="fas fa-vial text-warning me-2"></i>
                                                        Recommended Tests
                                                    </label>
                                                </div>
                                                <div className="form-text">
                                                    <i className="fas fa-info-circle me-1"></i>
                                                    List any diagnostic tests or lab work needed
                                                </div>
                                            </div>

                                        </div>

                                        {/* Submit Button */}
                                        <div className="text-center mt-5">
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
                                                        Generating Medical Record...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fas fa-save me-2"></i>
                                                        Generate Medical Record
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

export default GenerateMedicalRecords;