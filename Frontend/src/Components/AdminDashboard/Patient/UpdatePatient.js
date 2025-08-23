import { useParams ,useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import './UpdatePatient.css';
import Navbar from '../../NavBar/navbar';

const token = sessionStorage.getItem('token');

function UpdatePatient() {
    const navigate = useNavigate();
    const { patientId } = useParams();
    const [username, setUsername] = useState("");
    const [patientName, setPatientName] = useState("");
    var [age, setAge] = useState(""); // Change age to string
    const [gender, setGender] = useState("");
    var [dateOfBirth, setDateOfBirth] = useState(new Date().toISOString().split('T')[0]); // Initialize dateOfBirth with current date in "yyyy-MM-dd" format
    const [contactNumber, setContactNumber] = useState("");

    const [usernameError, setUsernameError] = useState("");
    const [patientNameError, setPatientNameError] = useState("");
    const [ageError, setAgeError] = useState("");
    const [genderError, setGenderError] = useState("");
    const [dateOfBirthError, setDateOfBirthError] = useState("");
    const [contactNumberError, setContactNumberError] = useState("");

    // State for inline messages and loading
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (patientId) {
            // Fetch patient details by ID and update state
            const fetchPatientDetails = async () => {
                try {
                    const response = await axios.get(`https://localhost:7283/ViewPatientById?id=${patientId}`,{
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const patientData = response.data;
                    setUsername(patientData.username);
                    setPatientName(patientData.patientName);
                    setAge(patientData.age.toString()); // Convert age to string
                    setGender(patientData.gender);
                    setDateOfBirth(patientData.dateOfBirth.split('T')[0]); // Format dateOfBirth as "yyyy-MM-dd"
                    setContactNumber(patientData.contactNumber);
                } catch (error) {
                    console.error('Error fetching patient details:', error);
                }
            };

            fetchPatientDetails();
        }
    }, [patientId]);

    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    };

    const validateUsername = () => {
        setUsernameError(username.length < 3 || username.length > 20 ? "Username must be between 3 and 20 characters long." : "");
    }

    // const validatePassword = () => {
    //     setPasswordError(password.length < 6 || password.length > 20 ? "Password must be between 6 and 20 characters long." : "");
    // }

    const validateContactNumber = () => {
        if (!contactNumber) {
            setContactNumberError('Contact number is required');
            return false;
        }
        if (contactNumber.length !== 10) {
            setContactNumberError('Contact number must be 10 digits long');
            return false;
        }
        setContactNumberError('');
        return true;
    };

    const validatePatientName = () => {
        if (!patientName.trim()) {
            setPatientNameError('Patient name is required');
            return false;
        }
        if (patientName.length < 2) {
            setPatientNameError('Patient name must be at least 2 characters');
            return false;
        }
        setPatientNameError('');
        return true;
    };

    const validateAge = () => {
        if (!age) {
            setAgeError('Age is required');
            return false;
        }
        if (age < 0 || age > 120) {
            setAgeError('Age must be between 0 and 120');
            return false;
        }
        setAgeError('');
        return true;
    };

    const validateGender = () => {
        if (!gender) {
            setGenderError('Gender is required');
            return false;
        }
        setGenderError('');
        return true;
    };

    const validateDateOfBirth = () => {
        if (!dateOfBirth) {
            setDateOfBirthError('Date of birth is required');
            return false;
        }
        setDateOfBirthError('');
        return true;
    };

    const updatePatient = async () => {
        // Clear previous messages
        clearMessages();

        // Validation logic goes here
        validateUsername();
        // validatePassword();
        validatePatientName();
        validateAge();
        validateGender();
        validateDateOfBirth();
        validateContactNumber();

        if (usernameError || patientNameError || ageError || genderError || dateOfBirthError || contactNumberError) {
            setErrorMessage("Please fix all validation errors before submitting.");
            return;
        }

        setIsSubmitting(true);

        const patient = {
            patientId: patientId, // Add patientId to the patient object
            username: username,
            patientName: patientName,
            age: parseInt(age), // Convert age back to number
            gender: gender,
            dateOfBirth: dateOfBirth,
            contactNumber: contactNumber
        };

        try {
            const response = await axios.put(`https://localhost:7283/UpdateAllDetailsOfThePatient`, patient,{
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.log(response);
            setSuccessMessage("Patient details updated successfully! Redirecting to patients list...");
            setIsSubmitting(false);

            // Redirect after showing success message for 3 seconds
            setTimeout(() => {
                navigate('/toPatientInfoAdmin');
            }, 3000);

        } catch (error) {
            console.error('Error updating patient:', error);
            setIsSubmitting(false);
            setErrorMessage(
                error.response?.data?.message ||
                'Failed to update patient details. Please try again.'
            );
        }
    };

    return (
        <div className="update-patient-main-section bg-light min-vh-100">
            <Navbar />
            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-lg-8 col-md-10">
                        {/* Header Section */}
                        <div className="text-center mb-5">
                            <div className="update-patient-header-icon">
                                <i className="fas fa-user-edit"></i>
                            </div>
                            <h1 className="display-5 fw-bold text-dark mt-4 mb-3 text-shadow">
                                Update Patient
                            </h1>
                            <p className="lead text-muted mb-0">
                                Modify patient information and details
                            </p>
                            <div className="header-divider mx-auto"></div>
                        </div>

                        {/* Update Form Card */}
                        <div className="card update-patient-card shadow-lg border-0">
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

                                        {/* Patient Name Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="text"
                                                    className={`form-control ${patientNameError ? 'is-invalid' : patientName ? 'is-valid' : ''}`}
                                                    id="patientName"
                                                    value={patientName}
                                                    onChange={(e) => {
                                                        setPatientName(e.target.value);
                                                        clearMessages();
                                                    }}
                                                    onBlur={validatePatientName}
                                                    placeholder="Patient Name"
                                                />
                                                <label htmlFor="patientName">
                                                    <i className="fas fa-user me-2"></i>Patient Name
                                                </label>
                                            </div>
                                            {patientNameError && (
                                                <div className="invalid-feedback">
                                                    {patientNameError}
                                                </div>
                                            )}
                                        </div>

                                        {/* Age Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="number"
                                                    className={`form-control ${ageError ? 'is-invalid' : age ? 'is-valid' : ''}`}
                                                    id="age"
                                                    value={age}
                                                    onChange={(e) => setAge(e.target.value)}
                                                    onBlur={validateAge}
                                                    placeholder="Age"
                                                />
                                                <label htmlFor="age">
                                                    <i className="fas fa-birthday-cake me-2"></i>Age
                                                </label>
                                            </div>
                                            {ageError && (
                                                <div className="invalid-feedback">
                                                    {ageError}
                                                </div>
                                            )}
                                        </div>

                                        {/* Gender Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <select
                                                    className={`form-select ${genderError ? 'is-invalid' : gender ? 'is-valid' : ''}`}
                                                    id="gender"
                                                    value={gender}
                                                    onChange={(e) => setGender(e.target.value)}
                                                    onBlur={validateGender}
                                                >
                                                    <option value="">Select Gender</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Others">Others</option>
                                                </select>
                                                <label htmlFor="gender">
                                                    <i className="fas fa-venus-mars me-2"></i>Gender
                                                </label>
                                            </div>
                                            {genderError && (
                                                <div className="invalid-feedback">
                                                    {genderError}
                                                </div>
                                            )}
                                        </div>

                                        {/* Date of Birth Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="date"
                                                    className={`form-control ${dateOfBirthError ? 'is-invalid' : dateOfBirth ? 'is-valid' : ''}`}
                                                    id="dateOfBirth"
                                                    value={dateOfBirth}
                                                    onChange={(e) => setDateOfBirth(e.target.value)}
                                                    onBlur={validateDateOfBirth}
                                                    placeholder="Date of Birth"
                                                />
                                                <label htmlFor="dateOfBirth">
                                                    <i className="fas fa-calendar-alt me-2"></i>Date of Birth
                                                </label>
                                            </div>
                                            {dateOfBirthError && (
                                                <div className="invalid-feedback">
                                                    {dateOfBirthError}
                                                </div>
                                            )}
                                        </div>

                                        {/* Contact Number Field */}
                                        <div className="col-md-6">
                                            <div className="form-floating">
                                                <input
                                                    type="tel"
                                                    className={`form-control ${contactNumberError ? 'is-invalid' : contactNumber ? 'is-valid' : ''}`}
                                                    id="contactNumber"
                                                    value={contactNumber}
                                                    onChange={(e) => setContactNumber(e.target.value)}
                                                    onBlur={validateContactNumber}
                                                    placeholder="Contact Number"
                                                />
                                                <label htmlFor="contactNumber">
                                                    <i className="fas fa-phone me-2"></i>Contact Number
                                                </label>
                                            </div>
                                            {contactNumberError && (
                                                <div className="invalid-feedback">
                                                    {contactNumberError}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <div className="text-center mt-5">
                                        <button
                                            type="button"
                                            disabled={isSubmitting}
                                            className="btn btn-primary btn-lg update-patient-btn px-5 py-3"
                                            onClick={updatePatient}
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
                                                    Updating Patient...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fas fa-save me-2"></i>
                                                    Update Patient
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

export default UpdatePatient;