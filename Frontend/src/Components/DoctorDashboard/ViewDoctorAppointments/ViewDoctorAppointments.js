import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ViewDoctorAppointments.css';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../../NavBar/navbar-doctor';

const token = sessionStorage.getItem('token');

function utcToIst(utcDateString) {
    const utcDate = new Date(utcDateString);
    const istTime = utcDate.getTime() + (5.5 * 60 * 60 * 1000);
    const istDate = new Date(istTime);
    return istDate.toISOString();
}

const DAppointment = () => {
    const { doctorId: urlDoctorId } = useParams();
    const [actualDoctorId, setActualDoctorId] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [filteredAppointments, setFilteredAppointments] = useState([]);
    const [selectedStatus, setSelectedStatus] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedDateTime, setSelectedDateTime] = useState(new Date());
    const [showDateTimePicker, setShowDateTimePicker] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    // State for inline messages and confirmations
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [showRescheduleConfirm, setShowRescheduleConfirm] = useState(false);
    const [appointmentToCancel, setAppointmentToCancel] = useState(null);
    const [appointmentToReschedule, setAppointmentToReschedule] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingAction, setProcessingAction] = useState("");

    // Get doctor ID from URL or session storage
    useEffect(() => {
        const getDoctorId = async () => {
            setLoading(true);
            setError('');
            let doctorId = urlDoctorId;

            console.log("URL Doctor ID:", urlDoctorId);

            // If doctorId is null or undefined, try to get it from session storage
            if (!doctorId || doctorId === 'null') {
                console.log("Doctor ID is null, trying to get from session storage...");
                const username = sessionStorage.getItem('username');
                const role = sessionStorage.getItem('role');

                console.log("Username from session:", username);
                console.log("Role from session:", role);

                if (username && role === 'Doctor') {
                    try {
                        // Try to get doctorId from sessionStorage first
                        const storedDoctorId = sessionStorage.getItem('doctorId');
                        if (storedDoctorId && storedDoctorId !== 'null' && storedDoctorId !== 'unknown') {
                            doctorId = storedDoctorId;
                            console.log("Doctor ID retrieved from session storage:", doctorId);
                        } else {
                            // If no stored doctorId, try to fetch it using the API
                            console.log("No doctorId found in session storage, trying to fetch from API");
                            try {
                                const response = await axios.get(`https://localhost:7283/api/Doctors/GetDoctorIdByUsername?username=${username}`, {
                                    headers: {
                                        Authorization: `Bearer ${token}`
                                    }
                                });

                                console.log("GetDoctorIdByUsername API response:", response.data);
                                console.log("Response data type:", typeof response.data);

                                if (typeof response.data === 'object' && response.data !== null) {
                                    doctorId = response.data.doctorId || response.data.userId || response.data.id;
                                } else {
                                    doctorId = response.data; // Direct ID value
                                }

                                if (doctorId) {
                                    sessionStorage.setItem('doctorId', doctorId);
                                    console.log("Doctor ID retrieved from API and stored:", doctorId);
                                } else {
                                    console.error("No valid doctor ID found in API response");
                                    setError('Unable to retrieve doctor information. Please contact administrator.');
                                }
                            } catch (apiError) {
                                console.error('Error fetching doctor ID from API:', apiError);
                                console.error('API Error details:', apiError.response?.data);
                                setError('Failed to retrieve doctor information. Please login again.');
                            }
                        }
                    } catch (error) {
                        console.error('Error fetching doctor ID:', error);
                        setError('Failed to retrieve doctor information');
                    }
                }
            }

            if (doctorId && doctorId !== 'null' && doctorId !== 'unknown') {
                setActualDoctorId(doctorId);
            } else {
                console.error('Unable to determine doctor ID. Final doctorId:', doctorId);
                setError('Unable to determine doctor ID. Please login again or contact administrator.');
                setLoading(false);
            }
        };

        getDoctorId();
    }, [urlDoctorId]);

    useEffect(() => {
        const fetchAppointments = async () => {
            if (!actualDoctorId) return;

            setLoading(true);
            setError('');

            try {
                console.log("Fetching appointments for doctorId:", actualDoctorId);
                console.log("Doctor ID type:", typeof actualDoctorId);

                // Try multiple possible API endpoints for fetching appointments
                const possibleEndpoints = [
                    `https://localhost:7283/ViewAppointmentsByDoctorId?doctorId=${actualDoctorId}`,
                    `https://localhost:7283/api/Appointments/ViewAppointmentsByDoctorId?doctorId=${actualDoctorId}`,
                    `https://localhost:7283/api/Appointment/ViewAppointmentsByDoctorId?doctorId=${actualDoctorId}`,
                    `https://localhost:7283/GetAppointmentsByDoctorId?doctorId=${actualDoctorId}`
                ];

                let appointmentsData = [];
                let endpointWorked = false;

                for (const endpoint of possibleEndpoints) {
                    try {
                        console.log("Trying appointments endpoint:", endpoint);
                        const response = await axios.get(endpoint, {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        });
                        appointmentsData = response.data || [];
                        console.log("API Response for doctor appointments:", appointmentsData);
                        console.log("Number of appointments found:", appointmentsData.length);
                        endpointWorked = true;
                        break;
                    } catch (endpointError) {
                        console.log("Appointments endpoint failed:", endpoint, endpointError.response?.status);
                        continue;
                    }
                }

                // If no specific endpoint worked, try to get all appointments and filter
                if (!endpointWorked) {
                    console.log("No specific endpoint worked, trying to get all appointments and filter...");
                    const allAppointmentsEndpoints = [
                        'https://localhost:7283/ViewAllAppointments',
                        'https://localhost:7283/api/Appointments/ViewAllAppointments',
                        'https://localhost:7283/api/Appointment/ViewAllAppointments',
                        'https://localhost:7283/GetAllAppointments'
                    ];

                    for (const endpoint of allAppointmentsEndpoints) {
                        try {
                            console.log("Trying all appointments endpoint:", endpoint);
                            const response = await axios.get(endpoint, {
                                headers: {
                                    Authorization: `Bearer ${token}`
                                }
                            });
                            const allAppointments = response.data || [];
                            console.log("All appointments in system:", allAppointments);
                            console.log("Looking for appointments with doctorId:", actualDoctorId);

                            appointmentsData = allAppointments.filter(apt => {
                                console.log(`Comparing: ${apt.doctorId} (${typeof apt.doctorId}) === ${actualDoctorId} (${typeof actualDoctorId})`);
                                return String(apt.doctorId) === String(actualDoctorId);
                            });
                            console.log("Matching appointments found:", appointmentsData);
                            endpointWorked = true;
                            break;
                        } catch (endpointError) {
                            console.log("All appointments endpoint failed:", endpoint, endpointError.response?.status);
                            continue;
                        }
                    }
                }

                if (!endpointWorked) {
                    setError('Unable to connect to the appointments service. Please check if the backend server is running.');
                } else {
                    setAppointments(appointmentsData);
                    setFilteredAppointments(appointmentsData);
                }

            } catch (error) {
                console.error('Error fetching appointments:', error);
                setError('Failed to fetch appointments. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchAppointments();
    }, [actualDoctorId]);

    // Separate fetchAppointments function for reuse
    const fetchAppointments = async () => {
        if (!actualDoctorId) return;

        setLoading(true);
        setError('');

        try {
            console.log("Fetching appointments for doctorId:", actualDoctorId);
            console.log("Doctor ID type:", typeof actualDoctorId);

            // Use the correct API endpoint based on your backend
            try {
                console.log("=== FETCHING APPOINTMENTS ===");
                console.log("Doctor ID:", actualDoctorId);
                console.log("Doctor ID type:", typeof actualDoctorId);
                console.log("Token exists:", !!token);
                console.log("API URL:", `https://localhost:7283/ViewAppointmentsByDoctorId?doctorId=${actualDoctorId}`);

                const response = await axios.get(`https://localhost:7283/ViewAppointmentsByDoctorId?doctorId=${actualDoctorId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                console.log("=== API RESPONSE SUCCESS ===");
                console.log("Response status:", response.status);
                console.log("Response data:", response.data);
                console.log("Response data type:", typeof response.data);
                console.log("Is array:", Array.isArray(response.data));

                const appointmentsData = response.data || [];
                console.log("Processed appointments data:", appointmentsData);
                console.log("Number of appointments found:", appointmentsData.length);

                setAppointments(appointmentsData);
                setFilteredAppointments(appointmentsData);
                setLoading(false);
                return;

            } catch (endpointError) {
                console.log("=== API ERROR ===");
                console.log("ViewAppointmentsByDoctorId endpoint failed");
                console.log("Error status:", endpointError.response?.status);
                console.log("Error data:", endpointError.response?.data);
                console.log("Error message:", endpointError.message);
                console.log("Full error:", endpointError);
            }

            // If the specific endpoint failed, try to get all appointments and filter
            console.log("=== TRYING FALLBACK METHOD ===");
            console.log("ViewAppointmentsByDoctorId failed, trying to get all appointments and filter...");
            try {
                const response = await axios.get('https://localhost:7283/ViewAllTheAppointments', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                console.log("=== FALLBACK API RESPONSE ===");
                console.log("All appointments response status:", response.status);
                console.log("All appointments response data:", response.data);

                const allAppointments = response.data || [];
                console.log("All appointments in system:", allAppointments);
                console.log("Total appointments count:", allAppointments.length);
                console.log("Looking for appointments with doctorId:", actualDoctorId);

                const filteredAppointments = allAppointments.filter(apt => {
                    console.log(`Comparing appointment ${apt.appointmentId}: doctorId ${apt.doctorId} (${typeof apt.doctorId}) === ${actualDoctorId} (${typeof actualDoctorId})`);
                    return String(apt.doctorId) === String(actualDoctorId);
                });
                console.log("=== FILTERING RESULTS ===");
                console.log("Matching appointments found:", filteredAppointments);
                console.log("Filtered appointments count:", filteredAppointments.length);

                setAppointments(filteredAppointments);
                setFilteredAppointments(filteredAppointments);

            } catch (allAppointmentsError) {
                console.log("=== FALLBACK ALSO FAILED ===");
                console.log("ViewAllTheAppointments endpoint also failed:", allAppointmentsError.response?.status);
                console.log("Error details:", allAppointmentsError.response?.data);
                console.log("Error message:", allAppointmentsError.message);
                setError('Unable to connect to the appointments service. Please check if the backend server is running.');
            }

        } catch (error) {
            console.error('Error fetching appointments:', error);
            setError('Failed to fetch appointments. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);
        clearMessages(); // Clear messages when user searches
        const filtered = appointments.filter(appointment =>
            appointment.appointmentId.toString().includes(query)
        );
        setFilteredAppointments(filtered);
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
            await axios.put(`https://localhost:7283/RescheduleAppointment`,
                {
                    id: selectedAppointment,
                    appointmentDate: utcToIst(selectedDateTime.toISOString())
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            // Update the status to "Rescheduled"
            await axios.put(`https://localhost:7283/StatusToRescheduleAppointment?id=${selectedAppointment}`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setSuccessMessage("Appointment has been rescheduled successfully!");
            setIsProcessing(false);
            fetchAppointments();
            setShowDateTimePicker(false);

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

            {/* Main Content */}
            <main className="flex-grow-1 pt-5">
                <div className="container py-5">
                    <div className="row">
                        <div className="col-12">

                            {/* Page Header */}
                            <div className="text-center mb-5">
                                <div className="page-icon mx-auto mb-4">
                                    <i className="fas fa-calendar-check"></i>
                                </div>
                                <h1 className="display-5 fw-bold text-gradient mb-3">
                                    Doctor Appointments
                                </h1>
                                <p className="lead text-muted mb-0">
                                    Manage your patient appointments and medical records
                                </p>
                                <div className="page-divider mx-auto mt-3"></div>
                            </div>

                            {/* Loading State */}
                            {loading && (
                                <div className="text-center py-5">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                    <p className="mt-3 text-muted">Loading appointments...</p>
                                </div>
                            )}

                            {/* Error State */}
                            {error && (
                                <div className="alert alert-danger" role="alert">
                                    <i className="fas fa-exclamation-triangle me-2"></i>
                                    {error}
                                    <button
                                        className="btn btn-outline-danger btn-sm ms-3"
                                        onClick={() => window.location.reload()}
                                    >
                                        Retry
                                    </button>
                                </div>
                            )}

                            {/* Filters and Search */}
                            {!loading && !error && (
                                <div className="row mb-4">
                                    <div className="col-lg-6 mb-3">
                                        <div className="filter-card">
                                            <div className="d-flex align-items-center">
                                                <i className="fas fa-filter text-primary me-2"></i>
                                                <label htmlFor="statusFilter" className="form-label mb-0 me-3 fw-medium">Filter by Status:</label>
                                                <select
                                                    id="statusFilter"
                                                    className="form-select form-select-sm"
                                                    value={selectedStatus}
                                                    onChange={(e) => handleFilterChange(e.target.value)}
                                                >
                                                    <option value="">All Appointments</option>
                                                    <option value="Rescheduled">Rescheduled</option>
                                                    <option value="upcoming">Upcoming</option>
                                                    <option value="Cancelled">Cancelled</option>
                                                    <option value="Completed">Completed</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                <div className="col-lg-6 mb-3">
                                    <div className="search-card">
                                        <div className="input-group">
                                            <span className="input-group-text bg-white border-end-0">
                                                <i className="fas fa-search text-muted"></i>
                                            </span>
                                            <input
                                                type="text"
                                                className="form-control border-start-0"
                                                placeholder="Search by appointment ID..."
                                                value={searchQuery}
                                                onChange={handleSearch}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            )}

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
                            {!loading && !error && (
                            <div className="row g-4">
                                {filteredAppointments.length > 0 ? (
                                    filteredAppointments.map(appointment => (
                                        <div key={appointment.appointmentId} className="col-lg-6 col-xl-4">
                                            <div className="appointment-card h-100">
                                                <div className="card-header d-flex justify-content-between align-items-center">
                                                    <div className="d-flex align-items-center">
                                                        <div className="appointment-id-badge">
                                                            #{appointment.appointmentId}
                                                        </div>
                                                    </div>
                                                    <div className={`status-badge status-${appointment.status.toLowerCase()}`}>
                                                        {appointment.status}
                                                    </div>
                                                </div>

                                                <div className="card-body">
                                                    <div className="patient-info mb-3">
                                                        <div className="d-flex align-items-center mb-2">
                                                            <i className="fas fa-user text-primary me-2"></i>
                                                            <h5 className="mb-0 fw-semibold">{appointment.patientName}</h5>
                                                        </div>
                                                        <div className="d-flex align-items-center text-muted mb-2">
                                                            <i className="fas fa-calendar text-muted me-2"></i>
                                                            <small>{new Date(appointment.appointmentDate).toLocaleString()}</small>
                                                        </div>
                                                    </div>

                                                    <div className="symptoms-section mb-3">
                                                        <div className="d-flex align-items-start">
                                                            <i className="fas fa-stethoscope text-success me-2 mt-1"></i>
                                                            <div>
                                                                <h6 className="mb-1 fw-medium">Symptoms</h6>
                                                                <p className="text-muted small mb-0">{appointment.symptoms}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="card-footer bg-transparent">
                                                    {appointment.status !== "Cancelled" && appointment.status !== "Completed" && (
                                                        <div className="d-flex flex-column gap-2">
                                                            <Link
                                                                className="btn btn-primary btn-sm rounded-pill"
                                                                to={`/doctorappointment/${actualDoctorId}/generate-medical-record/${appointment.appointmentId}`}
                                                            >
                                                                <i className="fas fa-file-medical me-2"></i>
                                                                Generate Medical Record
                                                            </Link>
                                                            <div className="d-flex gap-2">
                                                                <button
                                                                    className="btn btn-outline-danger btn-sm rounded-pill flex-fill"
                                                                    onClick={() => handleCancelClick(appointment.appointmentId)}
                                                                >
                                                                    <i className="fas fa-times me-1"></i>
                                                                    Cancel
                                                                </button>
                                                                <button
                                                                    className="btn btn-outline-info btn-sm rounded-pill flex-fill"
                                                                    onClick={() => handleRescheduleDateTimeClick(appointment.appointmentId)}
                                                                >
                                                                    <i className="fas fa-clock me-1"></i>
                                                                    Reschedule
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                    {(appointment.status === "Cancelled" || appointment.status === "Completed") && (
                                                        <div className="text-center py-2">
                                                            <span className="text-muted small">
                                                                <i className="fas fa-info-circle me-1"></i>
                                                                No actions available for {appointment.status.toLowerCase()} appointments
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-12">
                                        <div className="no-appointments-card text-center py-5">
                                            <div className="no-appointments-icon mb-3">
                                                <i className="fas fa-calendar-times"></i>
                                            </div>
                                            <h4 className="text-muted mb-2">No Appointments Found</h4>
                                            <p className="text-muted mb-0">
                                                {searchQuery ? 'Try adjusting your search criteria' : 'No appointments match the selected filters'}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            )}

                        </div>
                    </div>
                </div>
            </main>

            {/* Date Time Picker Modal */}
            {showDateTimePicker && (
                <div className="modal fade show d-block" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    <i className="fas fa-calendar-alt me-2"></i>
                                    Reschedule Appointment
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowDateTimePicker(false)}
                                ></button>
                            </div>
                            <div className="modal-body text-center">
                                <div className="mb-3">
                                    <DatePicker
                                        selected={selectedDateTime}
                                        onChange={date => setSelectedDateTime(date)}
                                        showTimeSelect
                                        showTimezone
                                        dateFormat="yyyy-MM-dd HH:mm zzz"
                                        minDate={new Date()}
                                        className="form-control"
                                        inline
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary rounded-pill"
                                    onClick={() => setShowDateTimePicker(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={isProcessing}
                                    className="btn btn-primary rounded-pill"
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

export default DAppointment;