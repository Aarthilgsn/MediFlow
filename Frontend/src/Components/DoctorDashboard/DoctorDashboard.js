/**
 * MediFlow HMS - Doctor Dashboard Component
 *
 * A modern, professional dashboard for doctors with clean Bootstrap styling
 * and consistent design aligned with the MediFlow HMS theme.
 *
 * @author MediFlow HMS Team
 * @version 2.0.0
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../../Components/NavBar/navbar-doctor';
import PrescriptionService from './Prescription/PrescriptionService';
import axios from 'axios';
import './DoctorDashboard.css';

const DoctorDashboard = () => {
    const { doctorId } = useParams();
    const [doctorData, setDoctorData] = useState(null);
    const [appointmentCount, setAppointmentCount] = useState(0);
    const [patientCount, setPatientCount] = useState(0);
    const [prescriptionCount, setPrescriptionCount] = useState(0);
    const [medicalRecordCount, setMedicalRecordCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const token = sessionStorage.getItem('token');

    // Fetch doctor data
    const fetchDoctorData = useCallback(async () => {
        try {
            console.log('Fetching doctor data for ID:', doctorId);
            const response = await axios.get(`https://localhost:7283/ViewDoctorById?id=${doctorId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.log('Doctor data received:', response.data);
            console.log('Doctor data keys:', Object.keys(response.data));
            console.log('Doctor specialization:', response.data.specialization || response.data.Specialization);
            console.log('Doctor email:', response.data.email || response.data.Email || response.data.emailId);
            console.log('Doctor contact:', response.data.contactNumber || response.data.ContactNumber);
            setDoctorData(response.data);
        } catch (error) {
            console.error('Error fetching doctor data:', error);
            setDoctorData(null);
        }
    }, [doctorId, token]);

    // Fetch appointment count
    const fetchAppointmentData = useCallback(async () => {
        try {
            console.log('Fetching appointment data for doctor:', doctorId);
            const response = await axios.get(`https://localhost:7283/ViewAppointmentsByDoctorId?doctorId=${doctorId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const appointments = response.data || [];
            console.log('Appointments found:', appointments.length);
            setAppointmentCount(appointments.length);

        } catch (error) {
            console.error('Error fetching appointments:', error);
            setAppointmentCount(0);
        }
    }, [doctorId, token]);

    // Fetch patient count (patients assigned to this doctor)
    const fetchPatientCount = useCallback(async () => {
        try {
            console.log('Fetching patient count for doctor:', doctorId);
            // Get all appointments for this doctor and count unique patients
            const response = await axios.get(`https://localhost:7283/ViewAppointmentsByDoctorId?doctorId=${doctorId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const appointments = response.data || [];
            const uniquePatients = [...new Set(appointments.map(apt => apt.patientId))];
            console.log('Unique patients found:', uniquePatients.length);
            setPatientCount(uniquePatients.length);

        } catch (error) {
            console.error('Error fetching patient count:', error);
            setPatientCount(0);
        }
    }, [doctorId, token]);

    // Fetch prescription count using PrescriptionService
    const fetchPrescriptionCount = useCallback(async () => {
        try {
            console.log('Fetching prescription count for doctor:', doctorId);

            // Use the PrescriptionService to get prescriptions for this doctor
            const prescriptions = await PrescriptionService.getPrescriptionsByDoctorId(doctorId);
            console.log('Prescriptions found for doctor:', prescriptions.length);

            setPrescriptionCount(prescriptions.length);

        } catch (error) {
            console.error('Error fetching prescriptions:', error);
            setPrescriptionCount(0);
        }
    }, [doctorId]);

    // Fetch medical record count
    const fetchMedicalRecordCount = useCallback(async () => {
        try {
            console.log('Fetching medical record count for doctor:', doctorId);
            const response = await axios.get(`https://localhost:7283/ViewAllMedicalRecordsByDoctorId?Id=${doctorId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const medicalRecords = response.data || [];
            console.log('Medical records found:', medicalRecords.length);
            setMedicalRecordCount(medicalRecords.length);

        } catch (error) {
            console.error('Error fetching medical records:', error);
            setMedicalRecordCount(0);
        }
    }, [doctorId, token]);

    // Load all data
    const loadAllData = useCallback(async () => {
        if (!doctorId) return;

        setLoading(true);
        console.log('=== LOADING DASHBOARD DATA FOR DOCTOR:', doctorId, '===');

        try {
            await Promise.all([
                fetchDoctorData(),
                fetchAppointmentData(),
                fetchPatientCount(),
                fetchPrescriptionCount(),
                fetchMedicalRecordCount()
            ]);
            console.log('=== ALL DATA LOADED SUCCESSFULLY ===');
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
    }, [doctorId, fetchDoctorData, fetchAppointmentData, fetchPatientCount, fetchPrescriptionCount, fetchMedicalRecordCount]);

    useEffect(() => {
        // Log doctor ID for debugging
        console.log('Doctor ID:', doctorId);

        // Load all dashboard data
        loadAllData();
    }, [doctorId, loadAllData]);



    return (
        <div className="min-vh-100 hospital-dashboard-bg">
            {/* Navigation */}
            <Navbar />

            {/* Hospital Dashboard Header - Same as Patient Dashboard */}
            <div className="hospital-header-section">
                <div className="container-fluid">
                    <div className="row align-items-center">
                        <div className="col-md-8">
                            <div className="hospital-header-content">
                                <div className="doctor-info-badge">
                                    <i className="fas fa-user-md me-2"></i>
                                    <span>Doctor ID: {doctorId}</span>
                                </div>
                                {doctorData && (
                                    <div className="doctor-profile-info">
                                        <h1 className="hospital-title">Welcome, Dr. {doctorData.doctorName}</h1>
                                        <p className="hospital-subtitle">Doctor Care Dashboard • Professional Medical Management</p>
                                        <div className="doctor-details">
                                            <span className="doctor-detail-item">
                                                <i className="fas fa-stethoscope me-1"></i>
                                                {doctorData.speciality || doctorData.Speciality || 'General Medicine'}
                                            </span>
                                            <span className="doctor-detail-item">
                                                <i className="fas fa-graduation-cap me-1"></i>
                                                {doctorData.qualification || doctorData.Qualification || 'Medical Degree'}
                                            </span>
                                            <span className="doctor-detail-item">
                                                <i className="fas fa-briefcase me-1"></i>
                                                {doctorData.designation || doctorData.Designation || 'Doctor'}
                                            </span>
                                            <span className="doctor-detail-item">
                                                <i className="fas fa-clock me-1"></i>
                                                {doctorData.experience || doctorData.Experience || '0'} years experience
                                            </span>
                                        </div>
                                    </div>
                                )}
                                {!doctorData && !loading && (
                                    <div>
                                        <h1 className="hospital-title">MediFlow Hospital Management</h1>
                                        <p className="hospital-subtitle">Doctor Care Dashboard • Professional Medical Management</p>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="hospital-status-panel">
                                <div className="status-item">
                                    <div className="status-indicator online"></div>
                                    <span>System Online</span>
                                </div>
                                <div className="current-time" id="currentTime">
                                    {new Date().toLocaleString()}
                                </div>
                                <button
                                    className="btn btn-outline-primary btn-sm mt-2"
                                    onClick={loadAllData}
                                    disabled={loading}
                                >
                                    <i className="fas fa-sync-alt me-1"></i>
                                    {loading ? 'Refreshing...' : 'Refresh Data'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Hospital Dashboard */}
            <div className="hospital-main-content">
                <div className="container-fluid px-4">

                    {/* Quick Stats Bar - Same as Patient Dashboard */}
                    <div className="hospital-stats-bar mb-4">
                        <div className="row g-3">
                            <div className="col-lg-3 col-md-6">
                                <div className="stat-card">
                                    <div className="stat-icon appointments">
                                        <i className="fas fa-calendar-check"></i>
                                    </div>
                                    <div className="stat-content">
                                        <div className="stat-number">
                                            {loading ? (
                                                <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                                            ) : appointmentCount}
                                        </div>
                                        <div className="stat-label">Appointments</div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-3 col-md-6">
                                <div className="stat-card">
                                    <div className="stat-icon prescriptions">
                                        <i className="fas fa-prescription-bottle-alt"></i>
                                    </div>
                                    <div className="stat-content">
                                        <div className="stat-number">
                                            {loading ? (
                                                <div className="spinner-border spinner-border-sm text-success" role="status"></div>
                                            ) : prescriptionCount}
                                        </div>
                                        <div className="stat-label">Prescriptions</div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-3 col-md-6">
                                <div className="stat-card">
                                    <div className="stat-icon notifications">
                                        <i className="fas fa-users"></i>
                                    </div>
                                    <div className="stat-content">
                                        <div className="stat-number">
                                            {loading ? (
                                                <div className="spinner-border spinner-border-sm text-warning" role="status"></div>
                                            ) : patientCount}
                                        </div>
                                        <div className="stat-label">Patients</div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-3 col-md-6">
                                <div className="stat-card">
                                    <div className="stat-icon health-status">
                                        <i className="fas fa-file-medical"></i>
                                    </div>
                                    <div className="stat-content">
                                        <div className="stat-number">
                                            {loading ? (
                                                <div className="spinner-border spinner-border-sm text-danger" role="status"></div>
                                            ) : medicalRecordCount}
                                        </div>
                                        <div className="stat-label">Medical Records</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Hospital Modules Grid - 2x2 Layout */}
                    <div className="hospital-modules-grid">
                        <div className="row g-4">
                            {/* Medical Services Module */}
                            <div className="col-lg-6 col-md-6">
                                <div className="hospital-module medical-services">
                                    <div className="module-header">
                                        <div className="module-icon">
                                            <i className="fas fa-calendar-check"></i>
                                        </div>
                                        <h3 className="module-title">Appointment Management</h3>
                                        <div className="module-status active">Active</div>
                                    </div>
                                    <div className="module-content">
                                        <Link to={`/doctorappointment/${doctorId}`} className="hospital-service-item" id="viewAppointmentButton1">
                                            <div className="service-icon">
                                                <i className="fas fa-calendar-check"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>View Appointments</h5>
                                                <p>Manage scheduled appointments and patient visits</p>
                                            </div>
                                            <div className="service-arrow">
                                                <i className="fas fa-chevron-right"></i>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* Medical Records Module */}
                            <div className="col-lg-6 col-md-6">
                                <div className="hospital-module medical-records">
                                    <div className="module-header">
                                        <div className="module-icon">
                                            <i className="fas fa-file-medical"></i>
                                        </div>
                                        <h3 className="module-title">Medical Records</h3>
                                        <div className="module-status secure">Secure</div>
                                    </div>
                                    <div className="module-content">
                                        <Link to={`/medicalhistory/${doctorId}`} className="hospital-service-item" id="medicalHistoryButton1">
                                            <div className="service-icon">
                                                <i className="fas fa-file-medical"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>Patient Medical History</h5>
                                                <p>Access and manage patient health records</p>
                                            </div>
                                            <div className="service-arrow">
                                                <i className="fas fa-chevron-right"></i>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* Prescription Management Module */}
                            <div className="col-lg-6 col-md-6">
                                <div className="hospital-module communication-hub">
                                    <div className="module-header">
                                        <div className="module-icon">
                                            <i className="fas fa-prescription-bottle"></i>
                                        </div>
                                        <h3 className="module-title">Prescription Hub</h3>
                                        <div className="module-status online">Online</div>
                                    </div>
                                    <div className="module-content">
                                        <Link to={`/prescriptions/${doctorId}`} className="hospital-service-item" id="prescriptionManagementButton1">
                                            <div className="service-icon">
                                                <i className="fas fa-prescription-bottle"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>Prescription Management</h5>
                                                <p>Create and manage patient prescriptions</p>
                                            </div>
                                            <div className="service-arrow">
                                                <i className="fas fa-chevron-right"></i>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* Feedback Management Module */}
                            <div className="col-lg-6 col-md-6">
                                <div className="hospital-module feedback-center">
                                    <div className="module-header">
                                        <div className="module-icon">
                                            <i className="fas fa-comments"></i>
                                        </div>
                                        <h3 className="module-title">Feedback Center</h3>
                                        <div className="module-status active">Active</div>
                                    </div>
                                    <div className="module-content">
                                        <Link to={`/doctor-feedback/${doctorId}`} className="hospital-service-item" id="feedbackCenterButton">
                                            <div className="service-icon">
                                                <i className="fas fa-comments"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>Doctor Feedback</h5>
                                                <p>View and manage patient feedback</p>
                                            </div>
                                            <div className="service-arrow">
                                                <i className="fas fa-chevron-right"></i>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activities - Based on Real Data */}
                    <div className="row">
                        <div className="col-12">
                            <div className="card">
                                <div className="card-header bg-white border-bottom">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h6 className="mb-0 fw-semibold">
                                            <i className="fas fa-history me-2" style={{ color: '#0F828C' }}></i>
                                            Dashboard Summary
                                        </h6>
                                        <small className="text-muted">Current Statistics</small>
                                    </div>
                                </div>
                                <div className="card-body p-3">
                                    {loading ? (
                                        <div className="text-center py-3">
                                            <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                                            <div className="mt-2 small text-muted">Loading summary...</div>
                                        </div>
                                    ) : (
                                        <div className="row">
                                            <div className="col-md-6">
                                                <div className="activity-item mb-3">
                                                    <div className="d-flex align-items-start">
                                                        <div className="activity-icon me-3">
                                                            <i className="fas fa-calendar-check text-primary"></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="fw-medium small">Total Appointments</div>
                                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                                {appointmentCount} appointments scheduled
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="activity-item mb-3">
                                                    <div className="d-flex align-items-start">
                                                        <div className="activity-icon me-3">
                                                            <i className="fas fa-user-injured text-success"></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="fw-medium small">Patient Management</div>
                                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                                {patientCount} patients under care
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <div className="activity-item mb-3">
                                                    <div className="d-flex align-items-start">
                                                        <div className="activity-icon me-3">
                                                            <i className="fas fa-prescription-bottle text-info"></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="fw-medium small">Prescriptions Issued</div>
                                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                                {prescriptionCount} prescriptions managed
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="activity-item mb-3">
                                                    <div className="d-flex align-items-start">
                                                        <div className="activity-icon me-3">
                                                            <i className="fas fa-file-medical text-warning"></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="fw-medium small">Medical Records</div>
                                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                                {medicalRecordCount} records maintained
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
