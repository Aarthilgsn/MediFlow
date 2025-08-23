import { useState} from "react"; // Importing React and useState hook
import axios from 'axios'; // Importing axios for API requests
import './AddPatient.css';
import Navbar from '../../NavBar/navbar';
import { useNavigate } from "react-router-dom";
const role = sessionStorage.getItem('username');

// Defining the Register component
function AddPatient() {
    const navigate = useNavigate();
    // State variables for form inputs
    // const keyword, setusername etc is Setter function of React Hook usestate, [username, setUsername]: This syntax is called array destructuring,
    const [username, setUsername] = useState(""); // this line of code is declaring a state variable username with an initial value of an empty string, and a setter function setUsername that can be used to update the username state. and same goes for Every variables
    const [password, setPassword] = useState("");
    const [patientName, setPatientName] = useState("");
    const [age, setAge] = useState("");
    const [gender, setGender] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState(new Date());
    const [contactNumber, setContactNumber] = useState("");

    // State variables for form input errors
    const [usernameError, setUsernameError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [patientNameError, setPatientNameError] = useState("");
    const [ageError, setAgeError] = useState("");
    const [genderError, setGenderError] = useState("");
    const [dateOfBirthError, setDateOfBirthError] = useState("");
    const [contactNumberError, setContactNumberError] = useState("");

    // State for inline messages and loading
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Function to validate username input
    const validateUsername = () => {
        setUsernameError(username.length < 3 || username.length > 20 ? "Username must be between 3 and 20 characters long." : "");
    }

    // Function to validate password input
    const validatePassword = () => {
        setPasswordError(password.length < 6 || password.length > 20 ? "Password must be between 6 and 20 characters long." : "");
    }

    // Function to validate patient name input
    const validatePatientName = () => {
        setPatientNameError(patientName.length < 3 || patientName.length > 50 ? "Name must be between 3 and 50 characters long." : "");
    }

    // Function to validate age input
    const validateAge = () => {
        setAgeError(isNaN(age) || age < 1 || age > 120 ? "Age must be a number between 1 and 120." : "");
    }

    // Function to validate gender input
    const validateGender = () => {
        setGenderError(gender === "" ? "Please select a gender." : "");
    }

    // Function to validate date of birth input
    const validateDateOfBirth = () => {
        setDateOfBirthError(dateOfBirth instanceof Date && dateOfBirth !== new Date() ? "Please select a date of birth." : "");
    }

    // Function to validate contact number input
    const validateContactNumber = () => {
        setContactNumberError(contactNumber.length !== 10 ? "Contact number must be 10 digits long." : "");
    }

    const clearMessages = () => {
        setSuccessMessage("");
        setErrorMessage("");
    };

    // Function to handle user registration
    const AddPatient = async () => {
        // Clear previous messages
        clearMessages();

        validateUsername();
        validatePassword();
        validatePatientName();
        validateAge();
        validateGender();
        validateDateOfBirth();
        validateContactNumber();

        // Check if any field has an error
        //If the condition is true, return; is called, which exits This means that if there are any errors
        //in the form any error messages are displayed and it stop the registration process till the errors are fixed

        if (usernameError||  passwordError || patientNameError || ageError || genderError || dateOfBirthError || contactNumberError) {
            setErrorMessage("Please fix all validation errors before submitting.");
            return;
        }
        else if(role !== 'Admin' )
        {
            setErrorMessage("Unauthorized: Only admins can add patients.");
            return;
        }

        setIsSubmitting(true);

        // Construct patient object with form data
        const patient = {
            username: username,
            password: password,
            role: "Patient", // Role is hardcoded to "Patient"
            patientName: patientName,
            age: age,
            gender: gender,
            dateOfBirth: dateOfBirth,
            contactNumber: contactNumber
        };

        // Log patient object to console
        console.log(patient);

        // Send API request to register user
        try {
            const response = await axios.post("https://localhost:7283/RegisterPatient", patient);

            console.log(response);
            setSuccessMessage("Patient added successfully! Redirecting to patients list...");
            setIsSubmitting(false);

            // Redirect after showing success message for 3 seconds
            setTimeout(() => {
                navigate('/toPatientInfoAdmin');
            }, 3000);

        } catch (error) {
            console.log(error);
            setIsSubmitting(false);
            setErrorMessage(
                error.response?.data?.message ||
                "Adding failed. Please try again."
            );
        }
    };
    
    

        return (
            <div className="min-vh-100 d-flex flex-column bg-light">
                <Navbar />

                {/* Main Content Section */}
                <div className="flex-grow-1 add-patient-main-section">
                    <div className="container py-5">
                        <div className="row justify-content-center">
                            <div className="col-lg-8 col-md-10 col-sm-12">
                                {/* Header Section */}
                                <div className="text-center mb-4">
                                    <div className="add-patient-header-icon mb-3">
                                        <i className="fas fa-user-plus"></i>
                                    </div>
                                    <h1 className="display-5 fw-bold text-primary mb-2">Add New Patient</h1>
                                    <p className="lead text-muted">Register a new patient in the system</p>
                                    <div className="header-divider mx-auto"></div>
                                </div>

                                {/* Add Patient Form Card */}
                                <div className="card border-0 shadow-lg add-patient-card">
                                    <div className="card-body p-5">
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
                                                            onChange={(e) => setUsername(e.target.value)}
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

                                                {/* Patient Name Field */}
                                                <div className="col-md-6">
                                                    <div className="form-floating">
                                                        <input
                                                            type="text"
                                                            className={`form-control ${patientNameError ? 'is-invalid' : patientName ? 'is-valid' : ''}`}
                                                            id="patientName"
                                                            placeholder="Patient Name"
                                                            value={patientName}
                                                            onChange={(e) => setPatientName(e.target.value)}
                                                            onBlur={validatePatientName}
                                                        />
                                                        <label htmlFor="patientName">
                                                            <i className="fas fa-user text-primary me-2"></i>
                                                            Patient Name
                                                        </label>
                                                        {patientNameError && <div className="invalid-feedback">{patientNameError}</div>}
                                                    </div>
                                                </div>

                                                {/* Age Field */}
                                                <div className="col-md-6">
                                                    <div className="form-floating">
                                                        <input
                                                            type="number"
                                                            className={`form-control ${ageError ? 'is-invalid' : age ? 'is-valid' : ''}`}
                                                            id="age"
                                                            placeholder="Age"
                                                            value={age}
                                                            onChange={(e) => setAge(e.target.value)}
                                                            onBlur={validateAge}
                                                        />
                                                        <label htmlFor="age">
                                                            <i className="fas fa-birthday-cake text-primary me-2"></i>
                                                            Age
                                                        </label>
                                                        {ageError && <div className="invalid-feedback">{ageError}</div>}
                                                    </div>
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
                                                            <i className="fas fa-venus-mars text-primary me-2"></i>
                                                            Gender
                                                        </label>
                                                        {genderError && <div className="invalid-feedback">{genderError}</div>}
                                                    </div>
                                                </div>

                                                {/* Date of Birth Field */}
                                                <div className="col-md-6">
                                                    <div className="form-floating">
                                                        <input
                                                            type="date"
                                                            className={`form-control ${dateOfBirthError ? 'is-invalid' : dateOfBirth ? 'is-valid' : ''}`}
                                                            id="dateOfBirth"
                                                            placeholder="Date of Birth"
                                                            value={dateOfBirth}
                                                            max={new Date().toISOString().split('T')[0]}
                                                            onChange={(e) => setDateOfBirth(e.target.value)}
                                                            onBlur={validateDateOfBirth}
                                                        />
                                                        <label htmlFor="dateOfBirth">
                                                            <i className="fas fa-calendar text-primary me-2"></i>
                                                            Date of Birth
                                                        </label>
                                                        {dateOfBirthError && <div className="invalid-feedback">{dateOfBirthError}</div>}
                                                    </div>
                                                </div>

                                                {/* Contact Number Field */}
                                                <div className="col-12">
                                                    <div className="form-floating">
                                                        <input
                                                            type="tel"
                                                            className={`form-control ${contactNumberError ? 'is-invalid' : contactNumber ? 'is-valid' : ''}`}
                                                            id="contactNumber"
                                                            placeholder="Contact Number"
                                                            value={contactNumber}
                                                            onChange={(e) => setContactNumber(e.target.value)}
                                                            onBlur={validateContactNumber}
                                                        />
                                                        <label htmlFor="contactNumber">
                                                            <i className="fas fa-phone text-primary me-2"></i>
                                                            Contact Number
                                                        </label>
                                                        {contactNumberError && <div className="invalid-feedback">{contactNumberError}</div>}
                                                    </div>
                                                </div>

                                                {/* Submit Button */}
                                                <div className="col-12 text-center mt-4">
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary btn-lg rounded-pill px-5 add-patient-btn"
                                                        onClick={AddPatient}
                                                    >
                                                        <i className="fas fa-plus me-2"></i>
                                                        Add Patient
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

export default AddPatient;