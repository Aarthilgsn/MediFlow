import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './UpdateDoctor.css';
import Navbar from '../../NavBar/navbar';

const token = sessionStorage.getItem('token');

function UpdateDoctor() {

    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const { doctorId } = useParams();
    const [doctorName, setDoctorName] = useState("");
    const [speciality, setSpeciality] = useState("");
    const [experience, setExperience] = useState("");
    const [qualification, setQualification] = useState("");
    const [designation, setDesignation] = useState("");

    const [usernameError, setUsernameError] = useState("");
    const [doctorNameError, setDoctorNameError] = useState("");
    const [specialityError, setSpecialityError] = useState("");
    const [experienceError, setExperienceError] = useState("");
    const [qualificationError, setQualificationError] = useState("");
    const [designationError, setDesignationError] = useState("");

    // State for inline messages and loading
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (doctorId) {
            const fetchDoctorDetails = async () => {
                try {
                    const response = await axios.get(`https://localhost:7283/ViewDoctorById?id=${doctorId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const doctorData = response.data;
                    setUsername(doctorData.username);
                    setDoctorName(doctorData.doctorName);
                    setSpeciality(doctorData.speciality);
                    setExperience(doctorData.experience.toString());
                    setQualification(doctorData.qualification);
                    setDesignation(doctorData.designation);
                } catch (error) {
                    console.error('Error fetching doctor details:', error);
                }
            };

            fetchDoctorDetails();
        }
    }, [doctorId]);


    const validateUsername = () => {
        setUsernameError(username.length < 3 || username.length > 20 ? "Username must be between 3 and 20 characters long." : "");
    }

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
        setQualificationError(qualification.length < 3 || qualification.length > 50 ? "Qualification must be between 3 and 50 characters long." : "");
    }

    const validateDesignation = () => {
        setDesignationError(designation.length < 3 || designation.length > 50 ? "Designation must be between 3 and 50 characters long." : "");
    }


    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    };

    const updateDoctor = async () => {
        // Clear previous messages
        clearMessages();

        validateUsername();
        validateDoctorName();
        validateSpeciality();
        validateExperience();
        validateQualification();
        validateDesignation();

        if (doctorNameError || specialityError || experienceError || qualificationError || designationError || usernameError) {
            setErrorMessage("Please fix all validation errors before submitting.");
            return;
        }

        setIsSubmitting(true);

        const doctor = {
            username: username,
            doctorId: doctorId,
            doctorName: doctorName,
            speciality: speciality,
            experience: parseInt(experience),
            qualification: qualification,
            designation: designation
        };

        try {
            const response = await axios.put(`https://localhost:7283/UpdateWholeOfTheDoctor`, doctor,{
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.log(response);
            setSuccessMessage("Doctor details updated successfully! Redirecting to doctors list...");
            setIsSubmitting(false);

            // Redirect after showing success message for 3 seconds
            setTimeout(() => {
                navigate('/toDoctors');
            }, 3000);

        } catch (error) {
            console.error('Error updating doctor:', error);
            setIsSubmitting(false);
            setErrorMessage(
                error.response?.data?.message ||
                'Failed to update doctor details. Please try again.'
            );
        }
    };

    return (
        <div className="update-doctor-main-section bg-light min-vh-100">
            <Navbar />
            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-lg-8 col-md-10">
                        {/* Header Section */}
                        <div className="text-center mb-5">
                            <div className="update-doctor-header-icon">
                                <i className="fas fa-user-edit"></i>
                            </div>
                            <h1 className="display-5 fw-bold text-dark mt-4 mb-3 text-shadow">
                                Update Doctor
                            </h1>
                            <p className="lead text-muted mb-0">
                                Modify doctor information and credentials
                            </p>
                            <div className="header-divider mx-auto"></div>
                        </div>

                        {/* Update Form Card */}
                        <div className="card update-doctor-card shadow-lg border-0">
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
                                                    <i className="fas fa-user-edit me-2"></i>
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
                                        {/* Username Field (Disabled) */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    id="username"
                                                    value={username}
                                                    disabled
                                                    placeholder="Username"
                                                />
                                                <label htmlFor="username">
                                                    <i className="fas fa-user me-2"></i>Username
                                                </label>
                                            </div>
                                            {usernameError && (
                                                <div className="invalid-feedback d-block">
                                                    {usernameError}
                                                </div>
                                            )}
                                        </div>

                                        {/* Doctor Name Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="text"
                                                    className={`form-control ${doctorNameError ? 'is-invalid' : doctorName ? 'is-valid' : ''}`}
                                                    id="doctorName"
                                                    value={doctorName}
                                                    onChange={(e) => setDoctorName(e.target.value)}
                                                    onBlur={validateDoctorName}
                                                    placeholder="Doctor Name"
                                                />
                                                <label htmlFor="doctorName">
                                                    <i className="fas fa-user-md me-2"></i>Doctor Name
                                                </label>
                                            </div>
                                            {doctorNameError && (
                                                <div className="invalid-feedback">
                                                    {doctorNameError}
                                                </div>
                                            )}
                                        </div>

                                        {/* Speciality Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="text"
                                                    className={`form-control ${specialityError ? 'is-invalid' : speciality ? 'is-valid' : ''}`}
                                                    id="speciality"
                                                    value={speciality}
                                                    onChange={(e) => setSpeciality(e.target.value)}
                                                    onBlur={validateSpeciality}
                                                    placeholder="Speciality"
                                                />
                                                <label htmlFor="speciality">
                                                    <i className="fas fa-stethoscope me-2"></i>Speciality
                                                </label>
                                            </div>
                                            {specialityError && (
                                                <div className="invalid-feedback">
                                                    {specialityError}
                                                </div>
                                            )}
                                        </div>

                                        {/* Experience Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="number"
                                                    className={`form-control ${experienceError ? 'is-invalid' : experience ? 'is-valid' : ''}`}
                                                    id="experience"
                                                    value={experience}
                                                    onChange={(e) => setExperience(e.target.value)}
                                                    onBlur={validateExperience}
                                                    placeholder="Experience (Years)"
                                                />
                                                <label htmlFor="experience">
                                                    <i className="fas fa-calendar-alt me-2"></i>Experience (Years)
                                                </label>
                                            </div>
                                            {experienceError && (
                                                <div className="invalid-feedback">
                                                    {experienceError}
                                                </div>
                                            )}
                                        </div>

                                        {/* Qualification Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="text"
                                                    className={`form-control ${qualificationError ? 'is-invalid' : qualification ? 'is-valid' : ''}`}
                                                    id="qualification"
                                                    value={qualification}
                                                    onChange={(e) => setQualification(e.target.value)}
                                                    onBlur={validateQualification}
                                                    placeholder="Qualification"
                                                />
                                                <label htmlFor="qualification">
                                                    <i className="fas fa-graduation-cap me-2"></i>Qualification
                                                </label>
                                            </div>
                                            {qualificationError && (
                                                <div className="invalid-feedback">
                                                    {qualificationError}
                                                </div>
                                            )}
                                        </div>

                                        {/* Designation Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="text"
                                                    className={`form-control ${designationError ? 'is-invalid' : designation ? 'is-valid' : ''}`}
                                                    id="designation"
                                                    value={designation}
                                                    onChange={(e) => setDesignation(e.target.value)}
                                                    onBlur={validateDesignation}
                                                    placeholder="Designation"
                                                />
                                                <label htmlFor="designation">
                                                    <i className="fas fa-briefcase me-2"></i>Designation
                                                </label>
                                            </div>
                                            {designationError && (
                                                <div className="invalid-feedback">
                                                    {designationError}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <div className="text-center mt-5">
                                        <button
                                            type="button"
                                            disabled={isSubmitting}
                                            className="btn btn-primary btn-lg update-doctor-btn px-5 py-3"
                                            onClick={updateDoctor}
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
                                                    Updating Doctor...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fas fa-save me-2"></i>
                                                    Update Doctor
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
        </div>
    );
}

export default UpdateDoctor;