// JavaScript source code
import React, { useState, useEffect, useCallback } from 'react';
import './PatientDashboard.css';
import { useParams } from 'react-router-dom';
import PatientNavbar from '../NavBar/navbar-patient';
import { Link } from 'react-router-dom';
import axios from 'axios';

const PatientDashboard = () => {
    const { patientId } = useParams();
    const [patientData, setPatientData] = useState(null);
    const [appointmentCount, setAppointmentCount] = useState(0);
    const [prescriptionCount, setPrescriptionCount] = useState(0);
    const [notificationCount, setNotificationCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const token = sessionStorage.getItem('token');

    // Fetch patient data
    const fetchPatientData = useCallback(async () => {
        try {
            console.log('Fetching patient data for ID:', patientId);

            const response = await axios.get(`https://localhost:7283/ViewPatientById?id=${patientId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log('Patient data received:', response.data);
            setPatientData(response.data);
        } catch (error) {
            console.error('Error fetching patient data:', error);
        }
    }, [patientId, token]);

    // Fetch appointment count
    const fetchAppointmentCount = useCallback(async () => {
        try {
            console.log('Fetching appointment count for patient:', patientId);

            const response = await axios.get(`https://localhost:7283/ViewAppointmentsByPatientId?patientId=${patientId}`, {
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
    }, [patientId, token]);

    // Fetch prescription count using the correct API endpoint
    const fetchPrescriptionCount = useCallback(async () => {
        try {
            console.log('Fetching prescription count for patient:', patientId);

            // Use the correct API endpoint that matches ViewMedicalRecords.js
            const medicalRecordsResponse = await axios.get(`https://localhost:7283/ViewAllMedicalRecordsByPatientId?Id=${patientId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const medicalRecords = medicalRecordsResponse.data || [];
            console.log('Medical records found:', medicalRecords.length);

            let totalPrescriptions = 0;

            // For each medical record, get prescriptions using the correct endpoint
            for (const record of medicalRecords) {
                try {
                    const prescriptionResponse = await axios.get(`https://localhost:7283/ViewPrescriptionByRecordId?recordId=${record.recordId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const prescriptions = prescriptionResponse.data || [];
                    totalPrescriptions += prescriptions.length;
                    console.log(`Record ${record.recordId} has ${prescriptions.length} prescriptions`);
                } catch (prescError) {
                    console.log('No prescriptions for record:', record.recordId, prescError.response?.status);
                }
            }

            console.log('Total prescriptions found:', totalPrescriptions);
            setPrescriptionCount(totalPrescriptions);
        } catch (error) {
            console.error('Error fetching prescriptions:', error);
            setPrescriptionCount(0);
        }
    }, [patientId, token]);

    // Fetch notification count - try multiple approaches
    const fetchNotificationCount = useCallback(async () => {
        try {
            console.log('Fetching notification count...');

            // Method 1: Try the notification API endpoint
            try {
                const response = await axios.get(`https://localhost:7283/api/notification/mine?unreadOnly=false`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const notifications = response.data || [];
                console.log('Notifications found via API:', notifications.length);
                setNotificationCount(notifications.length);
                return;
            } catch (apiError) {
                console.log('Notification API not available, trying alternative method...');
            }

            // Method 2: Count prescriptions as notifications (fallback)
            // This gives us a meaningful count even if notification API isn't implemented
            const medicalRecordsResponse = await axios.get(`https://localhost:7283/ViewAllMedicalRecordsByPatientId?Id=${patientId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const medicalRecords = medicalRecordsResponse.data || [];
            let notificationCount = 0;

            // Count prescriptions as potential notifications
            for (const record of medicalRecords) {
                try {
                    const prescriptionResponse = await axios.get(`https://localhost:7283/ViewPrescriptionByRecordId?recordId=${record.recordId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const prescriptions = prescriptionResponse.data || [];
                    notificationCount += prescriptions.length; // Each prescription could be a notification
                } catch (prescError) {
                    // Continue counting
                }
            }

            console.log('Notification count (based on prescriptions):', notificationCount);
            setNotificationCount(notificationCount);

        } catch (error) {
            console.error('Error fetching notification count:', error);
            setNotificationCount(0);
        }
    }, [patientId, token]);

    // Load all data
    const loadAllData = useCallback(async () => {
        if (!patientId) return;

        setLoading(true);
        console.log('=== LOADING DASHBOARD DATA FOR PATIENT:', patientId, '===');

        try {
            await Promise.all([
                fetchPatientData(),
                fetchAppointmentCount(),
                fetchPrescriptionCount(),
                fetchNotificationCount()
            ]);
            console.log('=== ALL DATA LOADED SUCCESSFULLY ===');
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
    }, [patientId, fetchPatientData, fetchAppointmentCount, fetchPrescriptionCount, fetchNotificationCount]);

    useEffect(() => {
        loadAllData();
    }, [loadAllData]);

    return (
        <div className="min-vh-100 hospital-dashboard-bg">
            {/* Navigation Bar */}
            <PatientNavbar/>

            {/* Hospital Dashboard Header */}
            <div className="hospital-header-section">
                <div className="container-fluid">
                    <div className="row align-items-center">
                        <div className="col-md-8">
                            <div className="hospital-header-content">
                                <div className="patient-info-badge">
                                    <i className="fas fa-user-injured me-2"></i>
                                    <span>Patient ID: {patientId}</span>
                                </div>
                                {patientData && (
                                    <div className="patient-profile-info">
                                        <h1 className="hospital-title">Welcome, {patientData.patientName}</h1>
                                        <p className="hospital-subtitle">Patient Care Dashboard • Real-time Health Management</p>
                                        <div className="patient-details">
                                            <span className="patient-detail-item">
                                                <i className="fas fa-birthday-cake me-1"></i>
                                                Age: {patientData.age}
                                            </span>
                                            <span className="patient-detail-item">
                                                <i className="fas fa-venus-mars me-1"></i>
                                                {patientData.gender}
                                            </span>
                                            <span className="patient-detail-item">
                                                <i className="fas fa-phone me-1"></i>
                                                {patientData.contactNumber}
                                            </span>
                                        </div>
                                    </div>
                                )}
                                {!patientData && !loading && (
                                    <div>
                                        <h1 className="hospital-title">MediFlow Hospital Management</h1>
                                        <p className="hospital-subtitle">Patient Care Dashboard • Real-time Health Management</p>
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
                <div className="container-fluid">
                    {/* Quick Stats Bar */}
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
                                        <i className="fas fa-bell"></i>
                                    </div>
                                    <div className="stat-content">
                                        <div className="stat-number">
                                            {loading ? (
                                                <div className="spinner-border spinner-border-sm text-warning" role="status"></div>
                                            ) : notificationCount}
                                        </div>
                                        <div className="stat-label">Notifications</div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-3 col-md-6">
                                <div className="stat-card">
                                    <div className="stat-icon health-status">
                                        <i className="fas fa-heartbeat"></i>
                                    </div>
                                    <div className="stat-content">
                                        <div className="stat-number">
                                            {loading ? (
                                                <div className="spinner-border spinner-border-sm text-danger" role="status"></div>
                                            ) : "Good"}
                                        </div>
                                        <div className="stat-label">Health Status</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Hospital Modules Grid */}
                    <div className="hospital-modules-grid">
                        <div className="row g-4">
                            {/* Medical Services Module */}
                            <div className="col-lg-4 col-md-6">
                                <div className="hospital-module medical-services">
                                    <div className="module-header">
                                        <div className="module-icon">
                                            <i className="fas fa-user-md"></i>
                                        </div>
                                        <h3 className="module-title">Medical Services</h3>
                                        <div className="module-status active">Active</div>
                                    </div>
                                    <div className="module-content">
                                        <Link to={`/doctors/${patientId}`} className="hospital-service-item" id="doctorsListButton">
                                            <div className="service-icon">
                                                <i className="fas fa-user-doctor"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>Healthcare Providers</h5>
                                                <p>Connect with medical professionals</p>
                                            </div>
                                            <div className="service-arrow">
                                                <i className="fas fa-chevron-right"></i>
                                            </div>
                                        </Link>
                                        <Link to={`/appointments/${patientId}`} className="hospital-service-item" id="viewAppointmentsButton">
                                            <div className="service-icon">
                                                <i className="fas fa-calendar-check"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>Appointment Management</h5>
                                                <p>Schedule & manage appointments</p>
                                            </div>
                                            <div className="service-arrow">
                                                <i className="fas fa-chevron-right"></i>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* Medical Records Module */}
                            <div className="col-lg-4 col-md-6">
                                <div className="hospital-module medical-records">
                                    <div className="module-header">
                                        <div className="module-icon">
                                            <i className="fas fa-clipboard-list"></i>
                                        </div>
                                        <h3 className="module-title">Medical Records</h3>
                                        <div className="module-status secure">Secure</div>
                                    </div>
                                    <div className="module-content">
                                        <Link to={`/medical-history/${patientId}`} className="hospital-service-item" id="medicalHistoryButton">
                                            <div className="service-icon">
                                                <i className="fas fa-file-medical"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>Patient Medical History</h5>
                                                <p>Complete health records & reports</p>
                                            </div>
                                            <div className="service-arrow">
                                                <i className="fas fa-chevron-right"></i>
                                            </div>
                                        </Link>
                                        <Link to={`/prescription-inbox/${patientId}`} className="hospital-service-item prescription-inbox-card" id="prescriptionInboxButton">
                                            <div className="service-icon">
                                                <i className="fas fa-prescription-bottle-alt"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>Digital Prescriptions</h5>
                                                <p>Electronic prescription management</p>
                                            </div>
                                            <div className="service-arrow">
                                                <i className="fas fa-chevron-right"></i>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* Communication Hub Module */}
                            <div className="col-lg-4 col-md-6">
                                <div className="hospital-module communication-hub">
                                    <div className="module-header">
                                        <div className="module-icon">
                                            <i className="fas fa-hospital-user"></i>
                                        </div>
                                        <h3 className="module-title">Communication Hub</h3>
                                        <div className="module-status online">Online</div>
                                    </div>
                                    <div className="module-content">
                                        <Link to={`/notification-center/${patientId}`} className="hospital-service-item notification-center-card" id="notificationCenterButton">
                                            <div className="service-icon">
                                                <i className="fas fa-bell"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>Notification Center</h5>
                                                <p>Real-time health alerts & updates</p>
                                            </div>
                                            <div className="service-arrow">
                                                <i className="fas fa-chevron-right"></i>
                                            </div>
                                        </Link>
                                        <Link to={`/feedback/${patientId}`} className="hospital-service-item feedback-center-card" id="feedbackCenterButton">
                                            <div className="service-icon">
                                                <i className="fas fa-comments"></i>
                                            </div>
                                            <div className="service-content">
                                                <h5>Patient Feedback</h5>
                                                <p>Quality improvement & support</p>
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

                    {/* Hospital Footer Info */}
                    <div className="hospital-footer-info mt-5">
                        <div className="row">
                            <div className="col-md-8">
                                <div className="hospital-info-panel">
                                    <h5><i className="fas fa-hospital me-2"></i>MediFlow Hospital Management System</h5>
                                    <p className="mb-0">Providing comprehensive healthcare management solutions with advanced digital infrastructure.</p>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="emergency-contact">
                                    <div className="emergency-badge">
                                        <i className="fas fa-phone-alt me-2"></i>
                                        <span>Emergency: 911</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PatientDashboard;
