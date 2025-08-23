import { useState } from "react"; // Importing React and useState hook
import axios from 'axios'; // Importing axios for API requests
import 'bootstrap/dist/css/bootstrap.min.css';
import './Register.css';
import { Link, useNavigate } from "react-router-dom";


// Defining the Register component
function Register() {
    const navigate = useNavigate(); // Creating a variable to handle navigation between pages using useNavigate hook
    // State variables for form inputs
    // const keyword, setusername etc is Setter function of React Hook usestate, [username, setUsername]: This syntax is called array destructuring,
    const [username, setUsername] = useState(""); // this line of code is declaring a state variable username with an initial value of an empty string, and a setter function setUsername that can be used to update the username state. and same goes for Every variables
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [patientName, setPatientName] = useState("");
    const [age, setAge] = useState("");
    const [gender, setGender] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState(new Date());
    const [contactNumber, setContactNumber] = useState("");

    // State variables for form input errors
    const [usernameError, setUsernameError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [patientNameError, setPatientNameError] = useState("");
    const [ageError, setAgeError] = useState("");
    const [genderError, setGenderError] = useState("");
    const [dateOfBirthError, setDateOfBirthError] = useState("");
    const [contactNumberError, setContactNumberError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState(""); // "success" or "error"
    const [isLoading, setIsLoading] = useState(false);

    // Function to validate username input
    const validateUsername = () => {
        setUsernameError(username.length < 3 || username.length > 20 ? "Username must be between 3 and 20 characters long." : "");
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

    // Function to handle user registration
    const register = async () => {
        setIsLoading(true);
        setMessage("");
        setMessageType("");

        validateUsername();
        validatePassword();
        validateEmail();
        validatePatientName();
        validateAge();
        validateGender();
        validateDateOfBirth();
        validateContactNumber();

        // Check if any field has an error
        //If the condition is true, return; is called, which exits This means that if there are any errors
        //in the form any error messages are displayed and it stop the registration process till the errors are fixed

        if (usernameError || passwordError || emailError || patientNameError || ageError || genderError || dateOfBirthError || contactNumberError) {
            setMessage("Please fix all validation errors before submitting.");
            setMessageType("error");
            setIsLoading(false);
            return;
        }

        // Construct patient object with form data
        const patient = {
            username: username,
            password: password,
            email: email,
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
            setMessage("Registration successful! Redirecting to login page...");
            setMessageType("success");

            // Redirect to login page after showing success message
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (error) {
            console.log(error);
            if (!error?.response) {
                setMessage("Server not responding. Please try again later.");
                setMessageType("error");
            } else if (error.response.status === 400) {
                setMessage("Please enter all required fields!");
                setMessageType("error");
            }
            else {
                setMessage(error.response.data || "Username already taken. Try a different username.");
                setMessageType("error");
            }
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            {/* Modern Navbar - Consistent with MainPage */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-gradient shadow-lg fixed-top">
                <div className="container-fluid px-4">
                    <Link className="navbar-brand fw-bold fs-3" to="/">
                        <i className="fas fa-user-md navbar-doctor-icon"></i>
                        <span className="navbar-brand-text">MediFlow</span>
                    </Link>

                    <div className="navbar-nav ms-auto">
                        <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to="/">
                            <i className="fas fa-home me-2"></i>
                            Home
                        </Link>
                        <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to="/login">
                            <i className="fas fa-sign-in-alt me-2"></i>
                            Login
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Main Registration Section */}
            <div className="flex-grow-1 d-flex align-items-center justify-content-center register-main-section">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-6 col-md-8 col-sm-10">
                            <div className="card border-0 shadow-lg register-card">
                                <div className="card-body p-5">
                                    {/* Header Section */}
                                    <div className="text-center mb-4">
                                        <div className="register-icon-wrapper mb-3">
                                            <i className="fas fa-user-plus register-icon"></i>
                                        </div>
                                        <h1 className="display-5 fw-bold text-primary mb-2">Create Account</h1>
                                        <p className="text-muted">Join MediFlow for better healthcare management</p>
                                    </div>

                                    {/* Message Display */}
                                    {message && (
                                        <div className={`alert ${messageType === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center mb-4`} role="alert">
                                            <i className={`fas ${messageType === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'} me-2`}></i>
                                            <div>{message}</div>
                                        </div>
                                    )}

                                    {/* Registration Form */}
                                    <form className="register-form">
                                        {/* Username Field */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-user-circle text-primary me-2"></i>
                                                Username
                                            </label>
                                            <input
                                                className="form-control form-control-lg border-0 shadow-sm"
                                                type="text"
                                                placeholder="Enter your username"
                                                value={username}
                                                onChange={(e) => setUsername(e.target.value)}
                                                onBlur={validateUsername}
                                            />
                                            {usernameError && <div className="text-danger mt-2 small">{usernameError}</div>}
                                        </div>

                                        {/* Password Field */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-lock text-primary me-2"></i>
                                                Password
                                            </label>
                                            <div className="position-relative">
                                                <input
                                                    className="form-control form-control-lg border-0 shadow-sm pe-5"
                                                    type={showPassword ? "text" : "password"}
                                                    placeholder="Enter your password"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    onBlur={validatePassword}
                                                />
                                                <button
                                                    type="button"
                                                    className="password-toggle-btn position-absolute top-50 end-0 translate-middle-y me-3"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    style={{zIndex: 10}}
                                                    title={showPassword ? "Hide password" : "Show password"}
                                                >
                                                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                                </button>
                                            </div>
                                            {passwordError && <div className="text-danger mt-2 small">{passwordError}</div>}
                                        </div>

                                        {/* Email Field */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-envelope text-primary me-2"></i>
                                                Email Address
                                            </label>
                                            <input
                                                className="form-control form-control-lg border-0 shadow-sm"
                                                type="email"
                                                placeholder="Enter your email address"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                onBlur={validateEmail}
                                            />
                                            {emailError && <div className="text-danger mt-2 small">{emailError}</div>}
                                        </div>

                                        {/* Patient Name Field */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-user text-primary me-2"></i>
                                                Full Name
                                            </label>
                                            <input
                                                className="form-control form-control-lg border-0 shadow-sm"
                                                type="text"
                                                placeholder="Enter your full name"
                                                value={patientName}
                                                onChange={(e) => setPatientName(e.target.value)}
                                                onBlur={validatePatientName}
                                            />
                                            {patientNameError && <div className="text-danger mt-2 small">{patientNameError}</div>}
                                        </div>

                                        {/* Age and Gender Row */}
                                        <div className="row mb-4">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark">
                                                    <i className="fas fa-birthday-cake text-primary me-2"></i>
                                                    Age
                                                </label>
                                                <input
                                                    className="form-control form-control-lg border-0 shadow-sm"
                                                    type="number"
                                                    placeholder="Age"
                                                    value={age}
                                                    onChange={(e) => setAge(e.target.value)}
                                                    onBlur={validateAge}
                                                />
                                                {ageError && <div className="text-danger mt-2 small">{ageError}</div>}
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark">
                                                    <i className="fas fa-venus-mars text-primary me-2"></i>
                                                    Gender
                                                </label>
                                                <select
                                                    className="form-select form-select-lg border-0 shadow-sm"
                                                    value={gender}
                                                    onChange={(e) => setGender(e.target.value)}
                                                    onBlur={validateGender}
                                                >
                                                    <option value="">Select Gender</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Others">Others</option>
                                                </select>
                                                {genderError && <div className="text-danger mt-2 small">{genderError}</div>}
                                            </div>
                                        </div>
                                        {/* Date of Birth Field */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-calendar-alt text-primary me-2"></i>
                                                Date of Birth
                                            </label>
                                            <input
                                                className="form-control form-control-lg border-0 shadow-sm"
                                                type="date"
                                                value={dateOfBirth}
                                                max={new Date().toISOString().split('T')[0]}
                                                onChange={(e) => setDateOfBirth(e.target.value)}
                                                onBlur={validateDateOfBirth}
                                            />
                                            {dateOfBirthError && <div className="text-danger mt-2 small">{dateOfBirthError}</div>}
                                        </div>

                                        {/* Contact Number Field */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-phone text-primary me-2"></i>
                                                Phone Number
                                            </label>
                                            <input
                                                className="form-control form-control-lg border-0 shadow-sm"
                                                type="tel"
                                                placeholder="Enter your phone number"
                                                value={contactNumber}
                                                onChange={(e) => setContactNumber(e.target.value)}
                                                onBlur={validateContactNumber}
                                            />
                                            {contactNumberError && <div className="text-danger mt-2 small">{contactNumberError}</div>}
                                        </div>

                                        {/* Register Button */}
                                        <div className="d-grid mb-4">
                                            <button
                                                type="button"
                                                className="btn btn-primary btn-lg rounded-pill shadow-sm register-btn"
                                                onClick={register}
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                        Creating Account...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fas fa-user-plus me-2"></i>
                                                        Create Account
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        {/* Login Link */}
                                        <div className="text-center">
                                            <p className="text-muted mb-0">
                                                Already have an account?
                                                <Link to='/login' className="text-primary text-decoration-none fw-semibold ms-1">
                                                    Sign In
                                                </Link>
                                            </p>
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

export default Register;