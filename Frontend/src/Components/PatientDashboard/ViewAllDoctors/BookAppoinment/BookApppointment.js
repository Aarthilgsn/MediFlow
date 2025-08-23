// import React from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { useState, useEffect } from 'react';
// import axios from 'axios';
// import '../BookAppoinment/BookAppointment.css';
// import PatientNavbar from '../../../NavBar/navbar-patient';
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";

// const token = sessionStorage.getItem('token');

// function utcToIst(utcDateString) {
//     const utcDate = new Date(utcDateString);
//     const istTime = utcDate.getTime() + (5.5 * 60 * 60 * 1000); // Add 5 hours and 30 minutes (5.5 hours) to convert from UTC to IST
//     const istDate = new Date(istTime);
//     return istDate.toISOString();
// }

// function BookAppointment() {
//     const navigate = useNavigate();

//     const { patientId, doctorId } = useParams();
//     const [appointmentDate, setAppointmentDate] = useState(new Date());
//     const [doctorName, setDoctorName] = useState("");
//     const [symptoms, setSymptoms] = useState("");
//     const [natureOfVisit, setNatureOfVisit] = useState("");
//     const [appointmentDateError, setAppointmentDateError] = useState("");
//     const [appointmentTimeError, setAppointmentTimeError] = useState("");
//     const [symptomsError, setSymptomsError] = useState("");
//     const [natureOfVisitError, setNatureOfVisitError] = useState("");

//     useEffect(() => {
//         if (doctorId) {
//             // Fetch patient details by ID and update state
//             const fetchDoctorDetails = async () => {
//                 try {
//                     const response = await axios.get(`http://localhost:5244/ViewDoctorById?id=${doctorId}`, {
//                         headers: {
//                             Authorization: `Bearer ${token}`
//                         }
//                     });
//                     console.log(response);
//                     var doctorData = response.data;
//                     setDoctorName(doctorData.doctorName);
//                 } catch (error) {
//                     console.error('Error fetching doctor details:', error);

//                 }
//             };

//             fetchDoctorDetails();
//         }
//     }, [patientId, doctorId]);


//     const validateAppointmentDate = () => {
//         setAppointmentDateError(appointmentDate === "" ? "Please select an appointment date." : "");
//     }
//     const validateSymptoms = () => {
//         setSymptomsError(symptoms === "" ? "Please enter symptoms." : "");
//     }

//     const validateNatureOfVisit = () => {
//         setNatureOfVisitError(natureOfVisit === "" ? "Please enter nature of visit." : "");
//     }

//     const bookAppointment = async () => {

//         validateAppointmentDate();
//         validateSymptoms();
//         validateNatureOfVisit();

//         if (appointmentDateError || appointmentTimeError || symptomsError || natureOfVisitError) {
//             return;
//         }

//         const appointmentData = {
//             patientId: patientId,
//             doctorId: doctorId,
//             appointmentDate: utcToIst(appointmentDate.toISOString()),
//             symptomsDescription: symptoms,
//             natureOfVisit: natureOfVisit
//         };

//         try {
//             // Send the appointment data to your API endpoint for booking
//             const response = await axios.post("http://localhost:5244/BookAnAppointment", appointmentData, {
//                 headers: {
//                     Authorization: `Bearer ${token}`
//                 }
//             });
//             console.log(response);
//             alert("Appointment booked successfully");
//             // Redirect to the appointments page for the current patient
//             navigate(`/appointments/${patientId}`);
//         } catch (error) {
//             console.error('Error booking appointment:', error);
//             alert('Failed to book. Choose diffrent time....');
//         }
//     };

//     return (

//         <div className="bookappointment-page">

//             <PatientNavbar />
//             <div className="bookappointment-container">
//                 <div className="bookappointments-box">
//                     <h2 className="text-center">Book Appointment</h2>
//                     <form id="appointment-form">
//                         <div className="form-group">
//                             <label htmlFor="doctorName">Doctor's Name:</label>
//                             <input type="text" className="form-control" value={doctorName} id="doctorName" readOnly></input>
//                         </div>

//                         <div className="form-group">
//                             <label htmlFor="patientName">Patient's Name:</label>
//                             <input type="text" className="form-control" id="patientName" required></input>
//                         </div>

//                         <div className="form-group">
//                             <label htmlFor="dob">Date of Birth:</label>
//                             <input type="date" className="form-control" id="dob" max={new Date().toISOString().split('T')[0]} required></input>
//                         </div>

//                         <div className="form-group">
//                             <label htmlFor="gender">Gender:</label>
//                             <select className="form-control" id="gender" required>
//                                 <option value="male">Male</option>
//                                 <option value="female">Female</option>
//                             </select>
//                         </div>

//                         <div className="form-group">
//                             <label htmlFor="contactNumber">Contact Number:</label>
//                             <input type="tel" className="form-control" id="contactNumber" required></input>
//                         </div>

//                         <div className="form-group">
//                             <label>Symptoms</label>
//                             <textarea
//                                 className="form-control"
//                                 placeholder="Enter symptoms"
//                                 value={symptoms}
//                                 onChange={(e) => setSymptoms(e.target.value)}
//                             />
//                             {symptomsError && <span className="text-danger">{symptomsError}</span>}
//                         </div>

//                         <div className="form-group">
//                             <label htmlFor="AppointmentDateTime">Preferred Appointment Date and Time:</label>
//                             <input className="form-control"
//                                 type="datetime-local"
//                                 selected={appointmentDate}
//                                 onChange={event => setAppointmentDate(new Date(event.target.value))}
//                                 dateFormat="yyyy-MM-dd HH:mm zzz"
//                                 min={new Date().toISOString().substring(0, 16)}
//                                 id="AppointmentDateTime" required></input>
//                         </div>

//                         <div className="form-group">
//                             <label>Nature of Visit</label>
//                             <input
//                                 className="form-control"
//                                 type="text"
//                                 placeholder="Enter nature of visit"
//                                 value={natureOfVisit}
//                                 onChange={(e) => setNatureOfVisit(e.target.value)}
//                             />
//                             {natureOfVisitError && <span className="text-danger">{natureOfVisitError}</span>}
//                         </div>

//                         <button
//                             type="submit"
//                             className="book-appointment-button btn btn-primary"
//                             onClick={bookAppointment}
//                         >
//                             Book Appointment
//                         </button>
//                     </form>
//                 </div>
//             </div>
//         </div>

//     );


// };

// export default BookAppointment


import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import '../BookAppoinment/BookAppointment.css';
import PatientNavbar from '../../../NavBar/navbar-patient';
const token = sessionStorage.getItem('token');

function utcToIst(utcDateString) {
    const utcDate = new Date(utcDateString);
    const istTime = utcDate.getTime() + (5.5 * 60 * 60 * 1000); // Add 5 hours and 30 minutes (5.5 hours) to convert from UTC to IST
    const istDate = new Date(istTime);
    return istDate.toISOString();
}

function BookAppointment() {
    const navigate = useNavigate();

    const { patientId, doctorId } = useParams();
    const [appointmentDate, setAppointmentDate] = useState(new Date());
    const [doctorName, setDoctorName] = useState("");
    const [symptoms, setSymptoms] = useState("");
    const [natureOfVisit, setNatureOfVisit] = useState("");
    const [appointmentDateError, setAppointmentDateError] = useState("");
    const [appointmentTimeError, setAppointmentTimeError] = useState("");
    const [symptomsError, setSymptomsError] = useState("");
    const [natureOfVisitError, setNatureOfVisitError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (doctorId) {
            // Fetch patient details by ID and update state
            const fetchDoctorDetails = async () => {
                try {
                    const response = await axios.get(`https://localhost:7283/ViewDoctorById?id=${doctorId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    console.log(response);
                    var doctorData = response.data;
                    setDoctorName(doctorData.doctorName);
                } catch (error) {
                    console.error('Error fetching doctor details:', error);

                }
            };

            fetchDoctorDetails();
        }
    }, [patientId, doctorId]);


    const validateAppointmentDate = () => {
        setAppointmentDateError(appointmentDate === "" ? "Please select an appointment date." : "");
    }
    const validateSymptoms = () => {
        setSymptomsError(symptoms === "" ? "Please enter symptoms." : "");
    }

    const validateNatureOfVisit = () => {
        setNatureOfVisitError(natureOfVisit === "" ? "Please enter nature of visit." : "");
    }

    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    }

    const bookAppointment = async (event) => {
        event.preventDefault();

        // Clear previous messages
        setSuccessMessage("");
        setErrorMessage("");
        setIsSubmitting(true);

        validateAppointmentDate();
        validateSymptoms();
        validateNatureOfVisit();

        if (appointmentDateError || appointmentTimeError || symptomsError || natureOfVisitError) {
            setIsSubmitting(false);
            setErrorMessage("Please fill in all required fields correctly.");
            return;
        }

        const appointmentData = {
            patientId: patientId,
            doctorId: doctorId,
            appointmentDate: utcToIst(appointmentDate.toISOString()),
            symptomsDescription: symptoms,
            natureOfVisit: natureOfVisit
        };

        console.log("Booking appointment with data:", appointmentData);
        console.log("Patient ID:", patientId);
        console.log("Doctor ID:", doctorId);

        try {
            // Send the appointment data to your API endpoint for booking
            const response = await axios.post("https://localhost:7283/BookAnAppointment", appointmentData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.log("Appointment booking response:", response);

            setSuccessMessage("Appointment booked successfully! Redirecting to your appointments...");
            setIsSubmitting(false);

            // Redirect after showing success message for 2 seconds
            setTimeout(() => {
                navigate(`/appointments/${patientId}`);
            }, 2000);

        } catch (error) {
            console.error('Error booking appointment:', error);
            console.error('Error details:', error.response?.data);

            setIsSubmitting(false);
            setErrorMessage(
                error.response?.data?.message ||
                'Failed to book appointment. Please choose a different time or try again later.'
            );
        }
    };

    return (
        <div className="min-vh-100 bg-light">
            <PatientNavbar />

            {/* Main Content */}
            <div className="container-fluid" style={{ paddingTop: '120px', paddingBottom: '2rem' }}>
                <div className="container">
                    {/* Page Header */}
                    <div className="row mb-5">
                        <div className="col-12 text-center">
                            <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                                 style={{
                                     width: '80px',
                                     height: '80px',
                                     background: 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)'
                                 }}>
                                <i className="fas fa-calendar-plus text-white fs-2"></i>
                            </div>
                            <h1 className="display-5 fw-bold text-dark mb-3">Book Appointment</h1>
                            <p className="lead text-muted">Schedule your consultation with our healthcare professionals</p>
                        </div>
                    </div>

                    {/* Appointment Form */}
                    <div className="row justify-content-center">
                        <div className="col-lg-8 col-xl-7">
                            <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                                {/* Card Header */}
                                <div className="card-header text-white py-4 border-0"
                                     style={{ background: 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)' }}>
                                    <div className="text-center">
                                        <h4 className="card-title mb-1 fw-bold">
                                            <i className="fas fa-user-md me-2"></i>
                                            Appointment Details
                                        </h4>
                                        <p className="card-text mb-0 opacity-75">
                                            Please fill in all required information
                                        </p>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="card-body p-4 p-md-5">
                                    {/* Success Message */}
                                    {successMessage && (
                                        <div className="alert alert-success border-0 rounded-3 mb-4"
                                             style={{
                                                 background: 'linear-gradient(135deg, rgba(40, 167, 69, 0.1) 0%, rgba(40, 167, 69, 0.05) 100%)',
                                                 borderLeft: '4px solid #28a745'
                                             }}>
                                            <div className="d-flex align-items-center">
                                                <div className="me-3">
                                                    <i className="fas fa-check-circle text-success fs-4"></i>
                                                </div>
                                                <div>
                                                    <h6 className="alert-heading mb-1 fw-bold text-success">Success!</h6>
                                                    <p className="mb-0 text-success">{successMessage}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Error Message */}
                                    {errorMessage && (
                                        <div className="alert alert-danger border-0 rounded-3 mb-4"
                                             style={{
                                                 background: 'linear-gradient(135deg, rgba(220, 53, 69, 0.1) 0%, rgba(220, 53, 69, 0.05) 100%)',
                                                 borderLeft: '4px solid #dc3545'
                                             }}>
                                            <div className="d-flex align-items-center">
                                                <div className="me-3">
                                                    <i className="fas fa-exclamation-triangle text-danger fs-4"></i>
                                                </div>
                                                <div>
                                                    <h6 className="alert-heading mb-1 fw-bold text-danger">Error!</h6>
                                                    <p className="mb-0 text-danger">{errorMessage}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <form id="appointment-form" onSubmit={bookAppointment}>
                                        {/* Doctor Information Section */}
                                        <div className="mb-5">
                                            <h5 className="fw-bold mb-3" style={{ color: '#0F828C' }}>
                                                <i className="fas fa-stethoscope me-2"></i>
                                                Doctor Information
                                            </h5>
                                            <div className="rounded-3 p-4" style={{ backgroundColor: 'rgba(15, 130, 140, 0.08)' }}>
                                                <div className="row">
                                                    <div className="col-12">
                                                        <label htmlFor="doctorName" className="form-label fw-semibold text-dark">
                                                            <i className="fas fa-user-md me-2" style={{ color: '#0F828C' }}></i>
                                                            Doctor's Name
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-control form-control-lg border-0 bg-white shadow-sm"
                                                            value={doctorName}
                                                            id="doctorName"
                                                            readOnly
                                                            style={{ fontSize: '1.1rem' }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Patient Information Section */}
                                        <div className="mb-5">
                                            <h5 className="fw-bold mb-3" style={{ color: '#0F828C' }}>
                                                <i className="fas fa-user me-2"></i>
                                                Patient Information
                                            </h5>
                                            <div className="row g-4">
                                                <div className="col-md-6">
                                                    <label htmlFor="patientName" className="form-label fw-semibold text-dark">
                                                        <i className="fas fa-id-card me-2" style={{ color: '#0F828C' }}></i>
                                                        Patient's Name *
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-lg border-2 border-light"
                                                        id="patientName"
                                                        placeholder="Enter full name"
                                                        required
                                                        style={{ transition: 'all 0.3s ease' }}
                                                        onFocus={(e) => {
                                                            e.target.style.borderColor = '#0F828C';
                                                            clearMessages();
                                                        }}
                                                        onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label htmlFor="dob" className="form-label fw-semibold text-dark">
                                                        <i className="fas fa-birthday-cake me-2" style={{ color: '#0F828C' }}></i>
                                                        Date of Birth *
                                                    </label>
                                                    <input
                                                        type="date"
                                                        className="form-control form-control-lg border-2 border-light"
                                                        id="dob"
                                                        max={new Date().toISOString().split('T')[0]}
                                                        required
                                                        style={{ transition: 'all 0.3s ease' }}
                                                        onFocus={(e) => e.target.style.borderColor = '#0F828C'}
                                                        onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label htmlFor="gender" className="form-label fw-semibold text-dark">
                                                        <i className="fas fa-venus-mars me-2" style={{ color: '#0F828C' }}></i>
                                                        Gender *
                                                    </label>
                                                    <select
                                                        className="form-select form-select-lg border-2 border-light"
                                                        id="gender"
                                                        required
                                                        style={{ transition: 'all 0.3s ease' }}
                                                        onFocus={(e) => e.target.style.borderColor = '#0F828C'}
                                                        onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                                                    >
                                                        <option value="">Select Gender</option>
                                                        <option value="male">Male</option>
                                                        <option value="female">Female</option>
                                                        <option value="other">Other</option>
                                                    </select>
                                                </div>
                                                <div className="col-md-6">
                                                    <label htmlFor="contactNumber" className="form-label fw-semibold text-dark">
                                                        <i className="fas fa-phone me-2" style={{ color: '#0F828C' }}></i>
                                                        Contact Number *
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        className="form-control form-control-lg border-2 border-light"
                                                        id="contactNumber"
                                                        placeholder="Enter phone number"
                                                        required
                                                        style={{ transition: 'all 0.3s ease' }}
                                                        onFocus={(e) => e.target.style.borderColor = '#0F828C'}
                                                        onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Appointment Details Section */}
                                        <div className="mb-5">
                                            <h5 className="fw-bold mb-3" style={{ color: '#0F828C' }}>
                                                <i className="fas fa-calendar-alt me-2"></i>
                                                Appointment Details
                                            </h5>
                                            <div className="row g-4">
                                                <div className="col-12">
                                                    <label htmlFor="AppointmentDateTime" className="form-label fw-semibold text-dark">
                                                        <i className="fas fa-clock me-2" style={{ color: '#0F828C' }}></i>
                                                        Preferred Appointment Date and Time *
                                                    </label>
                                                    <div className="position-relative">
                                                        <DatePicker
                                                            selected={appointmentDate}
                                                            onChange={date => setAppointmentDate(date)}
                                                            showTimeSelect
                                                            timeFormat="h:mm aa"
                                                            timeIntervals={15}
                                                            timeCaption="time"
                                                            dateFormat="MMMM d, yyyy h:mm aa"
                                                            minDate={new Date()}
                                                            className="form-control form-control-lg border-2 border-light"
                                                            style={{
                                                                transition: 'all 0.3s ease',
                                                                fontSize: '1rem'
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label fw-semibold text-dark">
                                                        <i className="fas fa-notes-medical me-2" style={{ color: '#0F828C' }}></i>
                                                        Nature of Visit *
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg border-2 border-light"
                                                        type="text"
                                                        placeholder="e.g., Regular checkup, Follow-up, Emergency"
                                                        value={natureOfVisit}
                                                        onChange={(e) => setNatureOfVisit(e.target.value)}
                                                        style={{ transition: 'all 0.3s ease' }}
                                                        onFocus={(e) => e.target.style.borderColor = '#0F828C'}
                                                        onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                                                    />
                                                    {natureOfVisitError && (
                                                        <div className="text-danger mt-2">
                                                            <i className="fas fa-exclamation-circle me-1"></i>
                                                            {natureOfVisitError}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label fw-semibold text-dark">
                                                        <i className="fas fa-thermometer-half me-2" style={{ color: '#0F828C' }}></i>
                                                        Symptoms *
                                                    </label>
                                                    <textarea
                                                        className="form-control form-control-lg border-2 border-light"
                                                        rows="3"
                                                        placeholder="Describe your symptoms in detail"
                                                        value={symptoms}
                                                        onChange={(e) => setSymptoms(e.target.value)}
                                                        style={{
                                                            transition: 'all 0.3s ease',
                                                            resize: 'vertical'
                                                        }}
                                                        onFocus={(e) => e.target.style.borderColor = '#0F828C'}
                                                        onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                                                    />
                                                    {symptomsError && (
                                                        <div className="text-danger mt-2">
                                                            <i className="fas fa-exclamation-circle me-1"></i>
                                                            {symptomsError}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Submit Button */}
                                        <div className="text-center pt-4">
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="btn btn-lg px-5 py-3 fw-bold text-white border-0 rounded-3"
                                                style={{
                                                    background: isSubmitting
                                                        ? 'linear-gradient(135deg, #6c757d 0%, #adb5bd 100%)'
                                                        : 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)',
                                                    transition: 'all 0.3s ease',
                                                    boxShadow: '0 0.5rem 1rem rgba(15, 130, 140, 0.3)',
                                                    cursor: isSubmitting ? 'not-allowed' : 'pointer'
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (!isSubmitting) {
                                                        e.target.style.transform = 'translateY(-2px)';
                                                        e.target.style.boxShadow = '0 1rem 2rem rgba(15, 130, 140, 0.4)';
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (!isSubmitting) {
                                                        e.target.style.transform = 'translateY(0)';
                                                        e.target.style.boxShadow = '0 0.5rem 1rem rgba(15, 130, 140, 0.3)';
                                                    }
                                                }}
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <div className="spinner-border spinner-border-sm me-2" role="status">
                                                            <span className="visually-hidden">Loading...</span>
                                                        </div>
                                                        Booking Appointment...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fas fa-calendar-check me-2"></i>
                                                        Book Appointment
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        {/* Help Text */}
                                        <div className="text-center mt-4">
                                            <small className="text-muted">
                                                <i className="fas fa-info-circle me-1"></i>
                                                All fields marked with * are required. You will receive a confirmation email once your appointment is booked.
                                            </small>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookAppointment
