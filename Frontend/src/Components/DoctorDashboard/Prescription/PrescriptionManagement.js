/**
 * MediFlow HMS - Prescription Management Dashboard
 * 
 * Comprehensive prescription management interface for doctors
 * Supports viewing, creating, updating, and managing all prescriptions
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../../NavBar/navbar-doctor';
import PrescriptionService from './PrescriptionService';
import './PrescriptionManagement.css';

const PrescriptionManagement = () => {
    const { doctorId } = useParams();
    const [prescriptions, setPrescriptions] = useState([]);
    const [filteredPrescriptions, setFilteredPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all'); // all, recent, byMedicine, byPatient, today
    const [selectedPrescription, setSelectedPrescription] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [statistics, setStatistics] = useState({});

    // Email functionality state
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [emailPrescription, setEmailPrescription] = useState(null);
    const [emailForm, setEmailForm] = useState({
        medicine: '',
        dosage: '',
        instructions: '',
        notes: ''
    });
    const [isEmailSending, setIsEmailSending] = useState(false);
    const [emailSuccess, setEmailSuccess] = useState('');
    const [emailError, setEmailError] = useState('');
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState('');

    useEffect(() => {
        fetchAllPrescriptions();
    }, [doctorId]);

    useEffect(() => {
        filterPrescriptions();
    }, [prescriptions, searchQuery, filterType]);

    const fetchAllPrescriptions = async () => {
        try {
            setLoading(true);

            // Fetch prescriptions for this specific doctor only
            console.log('Fetching prescriptions for doctor:', doctorId);
            const basicPrescriptions = await PrescriptionService.getPrescriptionsByDoctorId(doctorId);
            console.log('Basic prescriptions received for doctor:', basicPrescriptions);

            // Try to enrich prescriptions, but use basic ones if enrichment fails
            let finalPrescriptions = basicPrescriptions;
            try {
                const enrichedPrescriptions = await PrescriptionService.enrichPrescriptionsWithDetails(basicPrescriptions);
                console.log('Enriched prescriptions:', enrichedPrescriptions);
                finalPrescriptions = enrichedPrescriptions;
            } catch (enrichError) {
                console.warn('Enrichment failed, using basic prescriptions:', enrichError);
                finalPrescriptions = basicPrescriptions;
            }

            // Calculate statistics
            const stats = PrescriptionService.getPrescriptionStatistics(finalPrescriptions);
            console.log('Statistics calculated:', stats);

            setPrescriptions(finalPrescriptions);
            setStatistics(stats);
        } catch (error) {
            console.error('Error fetching prescriptions:', error);
            // Instead of alert, we could set an error state here
            // For now, just log the error - the UI will show empty state
        } finally {
            setLoading(false);
        }
    };

    const filterPrescriptions = () => {
        const filtered = PrescriptionService.searchAndFilterPrescriptions(prescriptions, searchQuery, filterType);
        setFilteredPrescriptions(filtered);
    };

    const handleViewDetails = (prescription) => {
        setSelectedPrescription(prescription);
        setShowModal(true);
    };

    // Clear all messages
    const clearMessages = () => {
        setEmailSuccess('');
        setEmailError('');
        setDownloadError('');
    };

    // Handle email prescription
    const handleEmailPrescription = (prescription) => {
        setEmailPrescription(prescription);
        setEmailForm({
            medicine: prescription.medicine || '',
            dosage: prescription.dosage || '',
            instructions: prescription.instructions || '',
            notes: ''
        });
        setShowEmailModal(true);
        clearMessages();
    };

    // Handle email form changes
    const handleEmailFormChange = (field, value) => {
        setEmailForm(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Send prescription email
    const handleSendEmail = async () => {
        if (!emailPrescription || !emailPrescription.appointmentId) {
            setEmailError('Unable to send email: Appointment information not found.');
            return;
        }

        setIsEmailSending(true);
        clearMessages();

        try {
            const response = await PrescriptionService.sendPrescriptionEmail(
                emailPrescription.appointmentId,
                emailForm
            );

            setEmailSuccess('Prescription email sent successfully! Patient will receive the PDF via email.');

            // Clear success message after 5 seconds
            setTimeout(() => {
                setEmailSuccess('');
            }, 5000);

            // Close modal after 2 seconds
            setTimeout(() => {
                setShowEmailModal(false);
                setEmailPrescription(null);
            }, 2000);

        } catch (error) {
            console.error('Error sending prescription email:', error);
            setEmailError(
                error.response?.data?.message ||
                'Failed to send prescription email. Please try again.'
            );
        } finally {
            setIsEmailSending(false);
        }
    };

    // Download prescription PDF
    const handleDownloadPDF = async (prescription) => {
        if (!prescription.appointmentId) {
            setDownloadError('Unable to download: Appointment information not found.');
            return;
        }

        setIsDownloading(true);
        clearMessages();

        try {
            await PrescriptionService.downloadPrescriptionPDF(prescription.appointmentId);

            // Show success message briefly
            setEmailSuccess('Prescription PDF downloaded successfully!');
            setTimeout(() => {
                setEmailSuccess('');
            }, 3000);

        } catch (error) {
            console.error('Error downloading prescription PDF:', error);
            setDownloadError(
                error.response?.data?.message ||
                'Failed to download prescription PDF. Please try again.'
            );
        } finally {
            setIsDownloading(false);
        }
    };



    if (loading) {
        return (
            <div className="min-vh-100 d-flex flex-column bg-light">
                <Navbar />
                <main className="flex-grow-1 d-flex align-items-center justify-content-center">
                    <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3 text-muted">Loading prescriptions...</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <Navbar />
            
            {/* Main Content */}
            <main className="flex-grow-1 pt-5">
                <div className="container py-5">
                    <div className="row">
                        <div className="col-12">
                            
                            {/* Page Header */}
                            <div className="text-center mb-5">
                                <div className="page-icon mx-auto mb-4">
                                    <i className="fas fa-prescription-bottle"></i>
                                </div>
                                <h1 className="display-5 fw-bold text-gradient mb-3">
                                    Prescription Management
                                </h1>
                                <p className="lead text-muted mb-0">
                                    Manage patient prescriptions and medication records
                                </p>
                                <div className="page-divider mx-auto mt-3"></div>
                            </div>

                            {/* Success Message */}
                            {emailSuccess && (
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
                                                        <i className="fas fa-envelope me-2"></i>
                                                        Success!
                                                    </h6>
                                                    <p className="mb-0 text-success">{emailSuccess}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Error Messages */}
                            {(emailError || downloadError) && (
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
                                                    <p className="mb-0 text-danger">{emailError || downloadError}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Search and Filter Controls */}
                            <div className="row mb-4">
                                <div className="col-lg-8">
                                    <div className="search-container">
                                        <div className="input-group">
                                            <span className="input-group-text bg-white border-end-0">
                                                <i className="fas fa-search text-muted"></i>
                                            </span>
                                            <input
                                                type="text"
                                                className="form-control border-start-0"
                                                placeholder="Search by medicine, patient name, or instructions..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="col-lg-4">
                                    <select
                                        className="form-select"
                                        value={filterType}
                                        onChange={(e) => setFilterType(e.target.value)}
                                    >
                                        <option value="all">All Prescriptions</option>
                                        <option value="recent">Recent Prescriptions</option>
                                        <option value="today">Today's Prescriptions</option>
                                        <option value="byMedicine">Sort by Medicine</option>
                                        <option value="byPatient">Sort by Patient</option>
                                    </select>
                                </div>
                            </div>

                            {/* Statistics Cards */}
                            <div className="row g-4 mb-5">
                                <div className="col-md-3">
                                    <div className="stat-card">
                                        <div className="stat-icon bg-primary">
                                            <i className="fas fa-prescription-bottle"></i>
                                        </div>
                                        <div className="stat-content">
                                            <h3 className="stat-number">{statistics.totalPrescriptions || 0}</h3>
                                            <p className="stat-label">Total Prescriptions</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="stat-card">
                                        <div className="stat-icon bg-success">
                                            <i className="fas fa-pills"></i>
                                        </div>
                                        <div className="stat-content">
                                            <h3 className="stat-number">{statistics.uniqueMedicines || 0}</h3>
                                            <p className="stat-label">Unique Medicines</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="stat-card">
                                        <div className="stat-icon bg-info">
                                            <i className="fas fa-users"></i>
                                        </div>
                                        <div className="stat-content">
                                            <h3 className="stat-number">{statistics.uniquePatients || 0}</h3>
                                            <p className="stat-label">Patients</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="stat-card">
                                        <div className="stat-icon bg-warning">
                                            <i className="fas fa-calendar-day"></i>
                                        </div>
                                        <div className="stat-content">
                                            <h3 className="stat-number">{statistics.todaysPrescriptions || 0}</h3>
                                            <p className="stat-label">Today's Prescriptions</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Prescriptions Grid */}
                            <div className="row g-4">
                                {filteredPrescriptions.length > 0 ? (
                                    filteredPrescriptions.map(prescription => (
                                        <div key={prescription.prescriptionId} className="col-lg-6 col-xl-4">
                                            <div className="prescription-card h-100">
                                                <div className="card-header d-flex justify-content-between align-items-center">
                                                    <div className="d-flex align-items-center">
                                                        <div className="prescription-id-badge">
                                                            Prescription #{prescription.prescriptionId}
                                                        </div>
                                                    </div>
                                                    <div className="record-badge">
                                                        Record #{prescription.recordId}
                                                    </div>
                                                </div>
                                                
                                                <div className="card-body">
                                                    <div className="patient-info mb-3">
                                                        <div className="d-flex align-items-center mb-2">
                                                            <i className="fas fa-user text-primary me-2"></i>
                                                            <h5 className="mb-0 fw-semibold">{prescription.patientName || 'Unknown Patient'}</h5>
                                                        </div>
                                                        <div className="d-flex align-items-center text-muted mb-3">
                                                            <i className="fas fa-calendar text-info me-2"></i>
                                                            <small>{prescription.appointmentDate ? new Date(prescription.appointmentDate).toLocaleDateString() : 'N/A'}</small>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="prescription-details">
                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-pills text-success me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Medicine</h6>
                                                                    <p className="text-muted small mb-0 fw-semibold">{prescription.medicine}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-weight text-warning me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Dosage</h6>
                                                                    <p className="text-muted small mb-0">{prescription.dosage}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-clipboard-list text-info me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Instructions</h6>
                                                                    <p className="text-muted small mb-0">
                                                                        {prescription.instructions?.length > 50 
                                                                            ? `${prescription.instructions.substring(0, 50)}...` 
                                                                            : prescription.instructions}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <div className="card-footer bg-transparent">
                                                    <div className="d-flex gap-2 mb-2">
                                                        <button
                                                            className="btn btn-outline-primary btn-sm rounded-pill flex-fill"
                                                            onClick={() => handleViewDetails(prescription)}
                                                        >
                                                            <i className="fas fa-eye me-1"></i>
                                                            View Details
                                                        </button>
                                                        <Link
                                                            to={`/medicalhistory/${doctorId}/update-prescription/${prescription.recordId}`}
                                                            className="btn btn-outline-warning btn-sm rounded-pill flex-fill"
                                                        >
                                                            <i className="fas fa-edit me-1"></i>
                                                            Edit
                                                        </Link>
                                                    </div>
                                                    <div className="d-flex gap-2">
                                                        <button
                                                            className="btn btn-sm rounded-pill flex-fill"
                                                            style={{
                                                                background: 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)',
                                                                border: 'none',
                                                                color: 'white',
                                                                transition: 'all 0.3s ease'
                                                            }}
                                                            onClick={() => handleEmailPrescription(prescription)}
                                                            disabled={isEmailSending}
                                                            onMouseEnter={(e) => {
                                                                e.target.style.transform = 'translateY(-2px)';
                                                                e.target.style.boxShadow = '0 4px 12px rgba(15, 130, 140, 0.3)';
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                e.target.style.transform = 'translateY(0)';
                                                                e.target.style.boxShadow = 'none';
                                                            }}
                                                        >
                                                            <i className="fas fa-envelope me-1"></i>
                                                            Email PDF
                                                        </button>
                                                        <button
                                                            className="btn btn-outline-success btn-sm rounded-pill flex-fill"
                                                            onClick={() => handleDownloadPDF(prescription)}
                                                            disabled={isDownloading}
                                                            style={{
                                                                borderColor: '#28a745',
                                                                color: '#28a745',
                                                                transition: 'all 0.3s ease'
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                e.target.style.backgroundColor = '#28a745';
                                                                e.target.style.color = 'white';
                                                                e.target.style.transform = 'translateY(-2px)';
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                e.target.style.backgroundColor = 'transparent';
                                                                e.target.style.color = '#28a745';
                                                                e.target.style.transform = 'translateY(0)';
                                                            }}
                                                        >
                                                            {isDownloading ? (
                                                                <>
                                                                    <div className="spinner-border spinner-border-sm me-1" role="status">
                                                                        <span className="visually-hidden">Loading...</span>
                                                                    </div>
                                                                    Downloading...
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <i className="fas fa-download me-1"></i>
                                                                    Download PDF
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-12">
                                        <div className="no-prescriptions-card text-center py-5">
                                            <div className="no-prescriptions-icon mb-3">
                                                <i className="fas fa-prescription-bottle"></i>
                                            </div>
                                            <h4 className="text-muted mb-2">No Prescriptions Found</h4>
                                            <p className="text-muted mb-4">
                                                {searchQuery ? 'No prescriptions match your search criteria.' : 'No prescriptions have been created yet.'}
                                            </p>
                                            <Link
                                                to={`/medicalhistory/${doctorId}`}
                                                className="btn btn-primary rounded-pill px-4"
                                            >
                                                <i className="fas fa-plus me-2"></i>
                                                Create First Prescription
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                </div>
            </main>

            {/* Email Prescription Modal */}
            {showEmailModal && emailPrescription && (
                <div className="modal fade show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header" style={{
                                background: 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)',
                                color: 'white'
                            }}>
                                <h5 className="modal-title">
                                    <i className="fas fa-envelope me-2"></i>
                                    Email Prescription to Patient
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowEmailModal(false)}
                                    disabled={isEmailSending}
                                ></button>
                            </div>
                            <div className="modal-body">
                                {/* Patient Information */}
                                <div className="row mb-4">
                                    <div className="col-12">
                                        <div className="alert" style={{
                                            background: 'linear-gradient(135deg, rgba(15, 130, 140, 0.1) 0%, rgba(120, 185, 181, 0.05) 100%)',
                                            border: '1px solid rgba(15, 130, 140, 0.2)',
                                            borderRadius: '10px'
                                        }}>
                                            <div className="d-flex align-items-center">
                                                <i className="fas fa-user-circle text-primary me-3 fs-4"></i>
                                                <div>
                                                    <h6 className="mb-1 fw-bold">Patient: {emailPrescription.patientName || 'Unknown Patient'}</h6>
                                                    <small className="text-muted">
                                                        Appointment Date: {emailPrescription.appointmentDate ?
                                                            new Date(emailPrescription.appointmentDate).toLocaleDateString() : 'N/A'}
                                                    </small>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Email Form */}
                                <form onSubmit={(e) => { e.preventDefault(); handleSendEmail(); }}>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                <i className="fas fa-pills text-success me-2"></i>
                                                Medicine Name *
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={emailForm.medicine}
                                                onChange={(e) => handleEmailFormChange('medicine', e.target.value)}
                                                required
                                                disabled={isEmailSending}
                                                placeholder="Enter medicine name"
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                <i className="fas fa-weight text-warning me-2"></i>
                                                Dosage *
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={emailForm.dosage}
                                                onChange={(e) => handleEmailFormChange('dosage', e.target.value)}
                                                required
                                                disabled={isEmailSending}
                                                placeholder="e.g., 500mg twice daily"
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-semibold">
                                                <i className="fas fa-clipboard-list text-info me-2"></i>
                                                Instructions *
                                            </label>
                                            <textarea
                                                className="form-control"
                                                rows="3"
                                                value={emailForm.instructions}
                                                onChange={(e) => handleEmailFormChange('instructions', e.target.value)}
                                                required
                                                disabled={isEmailSending}
                                                placeholder="Enter detailed instructions for the patient"
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-semibold">
                                                <i className="fas fa-sticky-note text-secondary me-2"></i>
                                                Additional Notes (Optional)
                                            </label>
                                            <textarea
                                                className="form-control"
                                                rows="2"
                                                value={emailForm.notes}
                                                onChange={(e) => handleEmailFormChange('notes', e.target.value)}
                                                disabled={isEmailSending}
                                                placeholder="Any additional notes or recommendations"
                                            ></textarea>
                                        </div>
                                    </div>
                                </form>

                                {/* Success/Error Messages in Modal */}
                                {emailSuccess && (
                                    <div className="alert alert-success mt-3 border-0" style={{
                                        background: 'linear-gradient(135deg, rgba(40, 167, 69, 0.1) 0%, rgba(40, 167, 69, 0.05) 100%)'
                                    }}>
                                        <i className="fas fa-check-circle me-2"></i>
                                        {emailSuccess}
                                    </div>
                                )}
                                {emailError && (
                                    <div className="alert alert-danger mt-3 border-0" style={{
                                        background: 'linear-gradient(135deg, rgba(220, 53, 69, 0.1) 0%, rgba(220, 53, 69, 0.05) 100%)'
                                    }}>
                                        <i className="fas fa-exclamation-triangle me-2"></i>
                                        {emailError}
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setShowEmailModal(false)}
                                    disabled={isEmailSending}
                                >
                                    <i className="fas fa-times me-2"></i>
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn text-white"
                                    style={{
                                        background: isEmailSending
                                            ? 'linear-gradient(135deg, #6c757d 0%, #adb5bd 100%)'
                                            : 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)',
                                        border: 'none',
                                        cursor: isEmailSending ? 'not-allowed' : 'pointer'
                                    }}
                                    onClick={handleSendEmail}
                                    disabled={isEmailSending || !emailForm.medicine || !emailForm.dosage || !emailForm.instructions}
                                >
                                    {isEmailSending ? (
                                        <>
                                            <div className="spinner-border spinner-border-sm me-2" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                            Sending Email...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-paper-plane me-2"></i>
                                            Send Prescription Email
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Prescription Details Modal */}
            {showModal && selectedPrescription && (
                <div className="modal fade show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    <i className="fas fa-prescription-bottle text-primary me-2"></i>
                                    Prescription Details
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowModal(false)}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <div className="detail-card">
                                            <h6 className="text-primary mb-2">
                                                <i className="fas fa-user me-2"></i>Patient Information
                                            </h6>
                                            <p className="mb-1"><strong>Name:</strong> {selectedPrescription.patientName || 'N/A'}</p>
                                            <p className="mb-0"><strong>Appointment Date:</strong> {selectedPrescription.appointmentDate ? new Date(selectedPrescription.appointmentDate).toLocaleDateString() : 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="detail-card">
                                            <h6 className="text-success mb-2">
                                                <i className="fas fa-file-medical me-2"></i>Record Information
                                            </h6>
                                            <p className="mb-1"><strong>Record ID:</strong> #{selectedPrescription.recordId}</p>
                                            <p className="mb-0"><strong>Appointment ID:</strong> #{selectedPrescription.appointmentId || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div className="col-12">
                                        <div className="detail-card">
                                            <h6 className="text-info mb-2">
                                                <i className="fas fa-pills me-2"></i>Prescription Details
                                            </h6>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <p className="mb-2"><strong>Medicine:</strong> {selectedPrescription.medicine}</p>
                                                    <p className="mb-2"><strong>Dosage:</strong> {selectedPrescription.dosage}</p>
                                                </div>
                                                <div className="col-md-6">
                                                    <p className="mb-2"><strong>Instructions:</strong></p>
                                                    <p className="text-muted">{selectedPrescription.instructions}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {selectedPrescription.currentSymptoms && (
                                        <div className="col-12">
                                            <div className="detail-card">
                                                <h6 className="text-warning mb-2">
                                                    <i className="fas fa-stethoscope me-2"></i>Medical Context
                                                </h6>
                                                <p className="mb-2"><strong>Symptoms:</strong> {selectedPrescription.currentSymptoms}</p>
                                                {selectedPrescription.treatmentPlan && (
                                                    <p className="mb-0"><strong>Treatment Plan:</strong> {selectedPrescription.treatmentPlan}</p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setShowModal(false)}
                                >
                                    Close
                                </button>
                                <Link
                                    to={`/medicalhistory/${doctorId}/update-prescription/${selectedPrescription.recordId}`}
                                    className="btn btn-primary"
                                    onClick={() => setShowModal(false)}
                                >
                                    <i className="fas fa-edit me-2"></i>
                                    Edit Prescription
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PrescriptionManagement;
