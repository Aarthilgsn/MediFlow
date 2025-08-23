// JavaScript source code
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../../NavBar/navbar-patient';
import { useParams } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './ViewAppointments.css';

const token = sessionStorage.getItem('token');

function utcToIst(utcDateString) {
    const utcDate = new Date(utcDateString);
    const istTime = utcDate.getTime() + (5.5 * 60 * 60 * 1000); // Add 5 hours and 30 minutes (5.5 hours) to convert from UTC to IST
    const istDate = new Date(istTime);
    return istDate.toISOString();
}

const PAppointment = () => {
    const { patientId } = useParams();

    const [appointments, setAppointments] = useState([]);
    const [filteredAppointments, setFilteredAppointments] = useState([]);
    const [selectedStatus, setSelectedStatus] = useState('');

    const [selectedDateTime, setSelectedDateTime] = useState(new Date());
    const [showDateTimePicker, setShowDateTimePicker] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [noAppointmentsMessage, setNoAppointmentsMessage] = useState('');

    // State for inline messages and confirmations
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [showRescheduleConfirm, setShowRescheduleConfirm] = useState(false);
    const [appointmentToCancel, setAppointmentToCancel] = useState(null);
    const [appointmentToReschedule, setAppointmentToReschedule] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingAction, setProcessingAction] = useState("");

    useEffect(() => {

        fetchAppointments();
    }, [patientId]);

    const fetchAppointments = async () => {
        try {

            const response = await axios.get(`https://localhost:7283/ViewAppointmentsByPatientId?patientId=${patientId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setAppointments(response.data);
        } catch (error) {
            console.error('Error fetching appointments:', error);
        }
    };

    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);
        clearMessages(); // Clear messages when user searches
        const filtered = appointments.filter(appointment => appointment.appointmentId.toString().includes(query));
        setFilteredAppointments(filtered);
        if (filtered.length === 0 && query !== '') {
            setNoAppointmentsMessage('No appointments found with the entered ID.');
        } else {
            setNoAppointmentsMessage('');
        }
    };

    let renderAppointments = filteredAppointments.length > 0 ? filteredAppointments : appointments;

    // Sort appointments by appointment date in decreasing order
    renderAppointments.sort((a, b) => new Date(b.appointmentId) - new Date(a.appointmentId));


    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    };

    const handleCancelClick = (appointmentId) => {
        setAppointmentToCancel(appointmentId);
        setShowCancelConfirm(true);
        clearMessages();
    };

    const handleCancelConfirm = async () => {
        if (!appointmentToCancel) return;

        setIsProcessing(true);
        setProcessingAction("Cancelling appointment...");
        setShowCancelConfirm(false);

        try {
            // Send a request to update the appointment status to "Cancelled"
            await axios.put(`https://localhost:7283/StatusToCancelAppointment?id=${appointmentToCancel}`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setSuccessMessage("Appointment cancelled successfully!");
            setIsProcessing(false);
            fetchAppointments();

            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMessage("");
            }, 3000);

        } catch (error) {
            console.error('Error cancelling appointment:', error);
            setIsProcessing(false);
            setErrorMessage(
                error.response?.data?.message ||
                "Failed to cancel appointment. Please try again."
            );
        }

        setAppointmentToCancel(null);
    };

    const handleCancelCancel = () => {
        setShowCancelConfirm(false);
        setAppointmentToCancel(null);
    };

    useEffect(() => {
        // Filter appointments based on selected status
        if (selectedStatus) {
            const filtered = appointments.filter(appointment => appointment.status === selectedStatus);
            setFilteredAppointments(filtered);
        } else {
            setFilteredAppointments(appointments);
        }
    }, [appointments, selectedStatus]);

    const handleFilterChange = (status) => {
        setSelectedStatus(status);
    };



    const validateDoctorExists = async (doctorId) => {
        try {
            const response = await axios.get(`https://localhost:7283/ViewDoctorById?id=${doctorId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return !!response.data; // Return true if the doctor exists, false otherwise
        } catch (error) {
            console.error('Error validating doctor:', error);
            return false; // Assume doctor does not exist if there's an error
        }
    };


    const handleRescheduleDateTimeClick = (appointmentId) => {
        setAppointmentToReschedule(appointmentId);
        setShowRescheduleConfirm(true);
        clearMessages();
    };

    const handleRescheduleDateTimeConfirm = () => {
        setShowRescheduleConfirm(false);
        setShowDateTimePicker(true); // Show the date-time picker
        setSelectedAppointment(appointmentToReschedule); // Set the selected appointment ID
        setAppointmentToReschedule(null);
    };

    const handleRescheduleDateTimeCancel = () => {
        setShowRescheduleConfirm(false);
        setAppointmentToReschedule(null);
    };


    const handleConfirmDateTime = async () => {
        const now = new Date();
        if (selectedDateTime < now) {
            setErrorMessage("Please select a future time for rescheduling.");
            return;
        }

        setIsProcessing(true);
        setProcessingAction("Rescheduling appointment...");

        try {
            await axios.put(`https://localhost:7283/RescheduleAppointment`, {
                id: selectedAppointment,
                appointmentDate: utcToIst(selectedDateTime.toISOString())  // Convert to IST
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Update the status to "Rescheduled"
            await axios.put(`https://localhost:7283/StatusToRescheduleAppointment?id=${selectedAppointment}`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setSuccessMessage("Appointment has been rescheduled successfully!");
            setIsProcessing(false);
            fetchAppointments();
            setShowDateTimePicker(false); // Hide the date-time picker after confirmation

            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMessage("");
            }, 3000);

        } catch (error) {
            console.error('Error rescheduling date-time:', error);
            setIsProcessing(false);
            setErrorMessage("An unexpected error occurred while rescheduling the appointment date-time.");
        }
    };

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <Navbar />

            {/* Main Content Section */}
            <div className="flex-grow-1 appointments-main-section">
                <div className="container py-5">
                    {/* Header Section */}
                    <div className="row mb-5">
                        <div className="col-12 text-center">
                            <div className="appointments-header-icon mb-3">
                                <i className="fas fa-calendar-check"></i>
                            </div>
                            <h1 className="display-4 fw-bold text-primary mb-3">My Appointments</h1>
                            <p className="lead text-muted">Manage and track your medical appointments</p>
                            <div className="header-divider mx-auto"></div>
                        </div>
                    </div>

                    {/* Filters Section */}
                    <div className="row mb-4">
                        <div className="col-12">
                            <div className="card border-0 shadow-sm filters-card">
                                <div className="card-body p-4">
                                    <div className="row g-3 align-items-end">
                                        {/* Search Input */}
                                        <div className="col-lg-6 col-md-6">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-search text-primary me-2"></i>
                                                Search Appointments
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control form-control-lg border-0 shadow-sm"
                                                placeholder="Search by appointment ID"
                                                value={searchQuery}
                                                onChange={handleSearch}
                                            />
                                        </div>

                                        {/* Status Filter */}
                                        <div className="col-lg-6 col-md-6">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-filter text-primary me-2"></i>
                                                Filter by Status
                                            </label>
                                            <select
                                                className="form-select form-select-lg border-0 shadow-sm"
                                                value={selectedStatus}
                                                onChange={(e) => handleFilterChange(e.target.value)}
                                            >
                                                <option value="">All Appointments</option>
                                                <option value="upcoming">Upcoming</option>
                                                <option value="Rescheduled">Rescheduled</option>
                                                <option value="Completed">Completed</option>
                                                <option value="Cancelled">Cancelled</option>
                                            </select>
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
                                                <i className="fas fa-calendar-check me-2"></i>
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

                    {/* Processing Message */}
                    {isProcessing && (
                        <div className="row mb-4">
                            <div className="col-12">
                                <div className="alert border-0 rounded-3"
                                     style={{
                                         background: 'linear-gradient(135deg, rgba(13, 110, 253, 0.1) 0%, rgba(13, 110, 253, 0.05) 100%)',
                                         borderLeft: '4px solid #0d6efd'
                                     }}>
                                    <div className="d-flex align-items-center">
                                        <div className="me-3">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="alert-heading mb-1 fw-bold text-primary">
                                                <i className="fas fa-clock me-2"></i>
                                                Processing...
                                            </h6>
                                            <p className="mb-0 text-primary">{processingAction}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Cancel Confirmation */}
                    {showCancelConfirm && (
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
                                                <i className="fas fa-times me-2"></i>
                                                Cancel Appointment
                                            </h6>
                                            <p className="mb-3 text-warning">Are you sure you want to cancel this appointment? This action cannot be undone.</p>
                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={handleCancelConfirm}
                                                    disabled={isProcessing}
                                                >
                                                    <i className="fas fa-times me-2"></i>
                                                    Yes, Cancel
                                                </button>
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={handleCancelCancel}
                                                    disabled={isProcessing}
                                                >
                                                    <i className="fas fa-arrow-left me-2"></i>
                                                    No, Keep
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Reschedule Confirmation */}
                    {showRescheduleConfirm && (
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
                                                <i className="fas fa-calendar-alt me-2"></i>
                                                Reschedule Appointment
                                            </h6>
                                            <p className="mb-3 text-warning">Are you sure you want to reschedule this appointment?</p>
                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-warning btn-sm"
                                                    onClick={handleRescheduleDateTimeConfirm}
                                                    disabled={isProcessing}
                                                >
                                                    <i className="fas fa-calendar-alt me-2"></i>
                                                    Yes, Reschedule
                                                </button>
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={handleRescheduleDateTimeCancel}
                                                    disabled={isProcessing}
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

                    {/* Appointments Grid */}
                    <div className="row">
                        {filteredAppointments.length > 0 ? (
                            filteredAppointments.map(appointment => (
                                <div key={appointment.appointmentId} className="col-lg-6 col-md-6 mb-4">
                                    <div className="card border-0 shadow-sm appointment-card h-100">
                                        <div className="card-body p-4">
                                            {/* Appointment Header */}
                                            <div className="d-flex justify-content-between align-items-start mb-3">
                                                <div>
                                                    <h5 className="card-title fw-bold text-primary mb-1">
                                                        <i className="fas fa-calendar-alt me-2"></i>
                                                        Appointment #{appointment.appointmentId}
                                                    </h5>
                                                    <span className={`badge rounded-pill status-badge status-${appointment.status.toLowerCase()}`}>
                                                        {appointment.status}
                                                    </span>
                                                </div>
                                                <div className="appointment-icon">
                                                    <i className="fas fa-stethoscope"></i>
                                                </div>
                                            </div>

                                            {/* Appointment Details */}
                                            <div className="appointment-details mb-4">
                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-user-md text-primary me-2"></i>
                                                    <span className="fw-semibold">Doctor:</span>
                                                    <span className="ms-1">{appointment.doctorName}</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-user text-primary me-2"></i>
                                                    <span className="fw-semibold">Patient:</span>
                                                    <span className="ms-1">{appointment.patientName}</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-clock text-primary me-2"></i>
                                                    <span className="fw-semibold">Date & Time:</span>
                                                    <span className="ms-1">{new Date(appointment.appointmentDate).toLocaleString()}</span>
                                                </div>

                                                <div className="detail-item mb-3">
                                                    <i className="fas fa-notes-medical text-primary me-2"></i>
                                                    <span className="fw-semibold">Symptoms:</span>
                                                    <div className="symptoms-text mt-1 p-2 bg-light rounded">
                                                        {appointment.symptoms}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            {appointment.status !== "Cancelled" && appointment.status !== "Completed" && (
                                                <div className="d-flex gap-2">
                                                    <button
                                                        className="btn btn-outline-primary btn-sm rounded-pill flex-fill reschedule-btn"
                                                        onClick={() => handleRescheduleDateTimeClick(appointment.appointmentId)}
                                                    >
                                                        <i className="fas fa-calendar-alt me-1"></i>
                                                        Reschedule
                                                    </button>
                                                    <button
                                                        className="btn btn-outline-danger btn-sm rounded-pill flex-fill cancel-btn"
                                                        onClick={() => handleCancelClick(appointment.appointmentId)}
                                                    >
                                                        <i className="fas fa-times me-1"></i>
                                                        Cancel
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-12">
                                <div className="text-center py-5">
                                    <div className="no-appointments-icon mb-3">
                                        <i className="fas fa-calendar-times"></i>
                                    </div>
                                    <h4 className="text-muted">No Appointments Found</h4>
                                    <p className="text-muted">You don't have any appointments matching your criteria</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {/* Date Time Picker Modal */}
            {showDateTimePicker && (
                <div className="modal fade show d-block" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header bg-primary text-white">
                                <h5 className="modal-title">
                                    <i className="fas fa-calendar-alt me-2"></i>
                                    Reschedule Appointment
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowDateTimePicker(false)}
                                ></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="text-center mb-3">
                                    <p className="text-muted">Select a new date and time for your appointment</p>
                                </div>
                                <div className="d-flex justify-content-center">
                                    <DatePicker
                                        selected={selectedDateTime}
                                        onChange={date => setSelectedDateTime(date)}
                                        showTimeSelect
                                        timeFormat="h:mm aa"
                                        timeIntervals={15}
                                        timeCaption="Time"
                                        dateFormat="MMMM d, yyyy h:mm aa"
                                        minDate={new Date()}
                                        className="form-control form-control-lg text-center"
                                        inline
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary rounded-pill px-4"
                                    onClick={() => setShowDateTimePicker(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={isProcessing}
                                    className="btn btn-primary rounded-pill px-4"
                                    onClick={handleConfirmDateTime}
                                    style={{
                                        background: isProcessing
                                            ? 'linear-gradient(135deg, #6c757d 0%, #adb5bd 100%)'
                                            : 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)',
                                        border: 'none',
                                        cursor: isProcessing ? 'not-allowed' : 'pointer',
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    {isProcessing ? (
                                        <>
                                            <div className="spinner-border spinner-border-sm me-2" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                            Rescheduling...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-check me-2"></i>
                                            Confirm Reschedule
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default PAppointment;