
import React, { useState} from "react";
import { useNavigate} from "react-router-dom";
import axios from 'axios';
import './AddDoctor.css';
import Navbar from '../../NavBar/navbar';
const token = sessionStorage.getItem('token');
const role = sessionStorage.getItem('username');

function AddDoctor() {
    const navigate = useNavigate();

    const [username, setUsername] = useState(""); // this line of code is declaring a state variable username with an initial value of an empty string, and a setter function setUsername that can be used to update the username state. and same goes for Every variables
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [doctorName, setDoctorName] = useState("");
    const [speciality, setSpeciality] = useState("");
    const [experience, setExperience] = useState("");
    const [qualification, setQualification] = useState("");
    const [designation, setDesignation] = useState("");

    const [usernameError, setUsernameError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [doctorNameError, setDoctorNameError] = useState("");
    const [specialityError, setSpecialityError] = useState("");
    const [experienceError, setExperienceError] = useState("");
    const [qualificationError, setQualificationError] = useState("");
    const [designationError, setDesignationError] = useState("");

    // State for inline messages and loading
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Function to validate username input
    const validateUsername = () => {
        setUsernameError(username.length < 6 || username.length > 20 ? "Username must be between 6 and 20 characters long." : "");
    }

    // Function to validate password input
    const validatePassword = () => {
        setPasswordError(password.length < 6 || password.length > 20 ? "Password must be between 6 and 20 characters long." : "");
    }

    // Function to validate email input
     const validateEmail = () => {
        if (!email.trim()) {
            setEmailError("Email address is required.");
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setEmailError("Please enter a valid email address.");
        } else {
            setEmailError("");
        }
    };

    const validateDoctorName = () => {
        setDoctorNameError(doctorName.length < 3 || doctorName.length > 50 ? "Doctor name must be between 3 and 50 characters long." : "");
    }

    const validateSpeciality = () => {
        setSpecialityError(speciality.length < 3 || speciality.length > 50 ? "Speciality must be between 3 and 50 characters long." : "");
    }

    const validateExperience = () => {
        setExperienceError(isNaN(experience) || experience < 1 ? "Experience must be a number greater than 0." : "");
    }

    const validateQualification = () => {
        setQualificationError(qualification.length < 2 || qualification.length > 50 ? "Qualification must be between 2 and 50 characters long." : "");
    }

    const validateDesignation = () => {
        setDesignationError(designation.length < 3 || designation.length > 50 ? "Designation must be between 3 and 50 characters long." : "");
    }


    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    };

    const AddDoctor = async () => {
        // Clear previous messages
        clearMessages();

        validateUsername();
        validatePassword();
        validateEmail();
        validateDoctorName();
        validateSpeciality();
        validateExperience();
        validateQualification();
        validateDesignation();

        if (passwordError || emailError || role !== 'Admin' || doctorNameError || specialityError || experienceError || qualificationError || designationError || usernameError) {
            setErrorMessage("Please fix all validation errors before submitting.");
            return;
        }

        if (role !== 'Admin') {
            setErrorMessage("Unauthorized: Only admins can add doctors.");
            return;
        }

        setIsSubmitting(true);

        const doctor = {
            username: username,
            doctorName: doctorName,
            password: password,
            email: email,
            role: "Doctor",
            speciality: speciality,
            experience: experience,
            qualification: qualification,
            designation: designation,
        };

        console.log(doctor);

        try {
            const response = await axios.post("https://localhost:7283/RegisterDoctor", doctor, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log(response);
            setSuccessMessage("Doctor Added Successfully! Redirecting to doctors list...");
            setIsSubmitting(false);

            // Redirect after showing success message for 3 seconds
            setTimeout(() => {
                navigate('/toDoctors');
            }, 3000);

        } catch (error) {
            console.log(error);
            setIsSubmitting(false);

            if (!error?.response) {
                setErrorMessage("Server not responding. Please try again later.");
            } else if (error.response.status === 400) {
                setErrorMessage("Please enter all required fields!");
            } else {
                setErrorMessage(
                    error.response.data ||
                    "Failed to add doctor. Please try again."
                );
            }
        }
    };

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <Navbar />

            {/* Main Content Section */}
            <div className="flex-grow-1 add-doctor-main-section">
                <div className="container py-5">
                    <div className="row justify-content-center">
                        <div className="col-lg-8 col-md-10 col-sm-12">
                            {/* Header Section */}
                            <div className="text-center mb-4">
                                <div className="add-doctor-header-icon mb-3">
                                    <i className="fas fa-user-plus"></i>
                                </div>
                                <h1 className="display-5 fw-bold text-primary mb-2">Add New Doctor</h1>
                                <p className="lead text-muted">Register a new healthcare professional</p>
                                <div className="header-divider mx-auto"></div>
                            </div>

                            {/* Add Doctor Form Card */}
                            <div className="card border-0 shadow-lg add-doctor-card">
                                <div className="card-body p-5">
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
                                                        <i className="fas fa-user-plus me-2"></i>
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

                                    <form>
                                        <div className="row g-4">
                                            {/* Username Field */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <input
                                                        type="text"
                                                        className={`form-control ${usernameError ? 'is-invalid' : username ? 'is-valid' : ''}`}
                                                        id="username"
                                                        placeholder="Username"
                                                        value={username}
                                                        onChange={(e) => {
                                                            setUsername(e.target.value);
                                                            clearMessages();
                                                        }}
                                                        onBlur={validateUsername}
                                                    />
                                                    <label htmlFor="username">
                                                        <i className="fas fa-user text-primary me-2"></i>
                                                        Username
                                                    </label>
                                                    {usernameError && <div className="invalid-feedback">{usernameError}</div>}
                                                </div>
                                            </div>

                                            {/* Password Field */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <input
                                                        type="password"
                                                        className={`form-control ${passwordError ? 'is-invalid' : password ? 'is-valid' : ''}`}
                                                        id="password"
                                                        placeholder="Password"
                                                        value={password}
                                                        onChange={(e) => setPassword(e.target.value)}
                                                        onBlur={validatePassword}
                                                    />
                                                    <label htmlFor="password">
                                                        <i className="fas fa-lock text-primary me-2"></i>
                                                        Password
                                                    </label>
                                                    {passwordError && <div className="invalid-feedback">{passwordError}</div>}
                                                </div>
                                            </div>

                                            {/* Email Field */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <input
                                                        type="email"
                                                        className={`form-control ${emailError ? 'is-invalid' : email ? 'is-valid' : ''}`}
                                                        id="email"
                                                        placeholder="Email Address"
                                                        value={email}
                                                        onChange={(e) => setEmail(e.target.value)}
                                                        onBlur={validateEmail}
                                                    />
                                                    <label htmlFor="email">
                                                        <i className="fas fa-envelope text-primary me-2"></i>
                                                        Email Address
                                                    </label>
                                                    {emailError && <div className="invalid-feedback">{emailError}</div>}
                                                </div>
                                            </div>

                                            {/* Doctor Name Field */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <input
                                                        type="text"
                                                        className={`form-control ${doctorNameError ? 'is-invalid' : doctorName ? 'is-valid' : ''}`}
                                                        id="doctorName"
                                                        placeholder="Doctor Name"
                                                        value={doctorName}
                                                        onChange={(e) => setDoctorName(e.target.value)}
                                                        onBlur={validateDoctorName}
                                                    />
                                                    <label htmlFor="doctorName">
                                                        <i className="fas fa-user-md text-primary me-2"></i>
                                                        Doctor Name
                                                    </label>
                                                    {doctorNameError && <div className="invalid-feedback">{doctorNameError}</div>}
                                                </div>
                                            </div>

                                            {/* Speciality Field */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <input
                                                        type="text"
                                                        className={`form-control ${specialityError ? 'is-invalid' : speciality ? 'is-valid' : ''}`}
                                                        id="speciality"
                                                        placeholder="Speciality"
                                                        value={speciality}
                                                        onChange={(e) => setSpeciality(e.target.value)}
                                                        onBlur={validateSpeciality}
                                                    />
                                                    <label htmlFor="speciality">
                                                        <i className="fas fa-stethoscope text-primary me-2"></i>
                                                        Speciality
                                                    </label>
                                                    {specialityError && <div className="invalid-feedback">{specialityError}</div>}
                                                </div>
                                            </div>

                                            {/* Experience Field */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <input
                                                        type="number"
                                                        className={`form-control ${experienceError ? 'is-invalid' : experience ? 'is-valid' : ''}`}
                                                        id="experience"
                                                        placeholder="Experience"
                                                        value={experience}
                                                        onChange={(e) => setExperience(e.target.value)}
                                                        onBlur={validateExperience}
                                                    />
                                                    <label htmlFor="experience">
                                                        <i className="fas fa-calendar-alt text-primary me-2"></i>
                                                        Experience (Years)
                                                    </label>
                                                    {experienceError && <div className="invalid-feedback">{experienceError}</div>}
                                                </div>
                                            </div>

                                            {/* Qualification Field */}
                                            <div className="col-md-6">
                                                <div className="form-floating">
                                                    <input
                                                        type="text"
                                                        className={`form-control ${qualificationError ? 'is-invalid' : qualification ? 'is-valid' : ''}`}
                                                        id="qualification"
                                                        placeholder="Qualification"
                                                        value={qualification}
                                                        onChange={(e) => setQualification(e.target.value)}
                                                        onBlur={validateQualification}
                                                    />
                                                    <label htmlFor="qualification">
                                                        <i className="fas fa-graduation-cap text-primary me-2"></i>
                                                        Qualification
                                                    </label>
                                                    {qualificationError && <div className="invalid-feedback">{qualificationError}</div>}
                                                </div>
                                            </div>

                                            {/* Designation Field */}
                                            <div className="col-12">
                                                <div className="form-floating">
                                                    <input
                                                        type="text"
                                                        className={`form-control ${designationError ? 'is-invalid' : designation ? 'is-valid' : ''}`}
                                                        id="designation"
                                                        placeholder="Designation"
                                                        value={designation}
                                                        onChange={(e) => setDesignation(e.target.value)}
                                                        onBlur={validateDesignation}
                                                    />
                                                    <label htmlFor="designation">
                                                        <i className="fas fa-briefcase text-primary me-2"></i>
                                                        Designation
                                                    </label>
                                                    {designationError && <div className="invalid-feedback">{designationError}</div>}
                                                </div>
                                            </div>

                                            {/* Submit Button */}
                                            <div className="col-12 text-center mt-4">
                                                <button
                                                    type="button"
                                                    disabled={isSubmitting}
                                                    className="btn btn-primary btn-lg rounded-pill px-5 add-doctor-btn"
                                                    onClick={AddDoctor}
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
                                                            Adding Doctor...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="fas fa-plus me-2"></i>
                                                            Add Doctor
                                                        </>
                                                    )}
                                                </button>
                                            </div>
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
}

export default AddDoctor;