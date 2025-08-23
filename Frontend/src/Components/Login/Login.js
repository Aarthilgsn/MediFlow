
import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loggedin, setLoggedin] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState(""); // "success" or "error"
    const [isLoading, setIsLoading] = useState(false);


    const fetchUserId = async (role) => {
        try {
            console.log(`=== FETCHING ${role.toUpperCase()} ID ===`);
            console.log('Username:', username);
            console.log('Username type:', typeof username);
            console.log('Username length:', username.length);
            console.log('Username trimmed:', username.trim());

            let apiUrl;

            // Set the API endpoint based on the user's role
            if (role === 'Doctor') {
                apiUrl = `https://localhost:7283/api/Doctors/GetDoctorIdByUsername?username=${encodeURIComponent(username)}`;
            } else if (role === 'Patient') {
                apiUrl = `https://localhost:7283/api/Patient/GetPatientIdByUsername?username=${encodeURIComponent(username)}`;
            }

            console.log('API URL:', apiUrl);
            console.log('Token exists:', !!sessionStorage.getItem('token'));

            const response = await fetch(apiUrl, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log('Response status:', response.status);
            console.log('Response ok:', response.ok);

            if (response.ok) {
                const data = await response.json();
                console.log(`=== ${role.toUpperCase()} API SUCCESS ===`);
                console.log('Raw response data:', data);
                console.log('Response data type:', typeof data);
                console.log('Response data JSON:', JSON.stringify(data, null, 2));

                // The API might return just the ID as a number/string, or an object
                if (typeof data === 'object' && data !== null) {
                    console.log('Object keys:', Object.keys(data));
                    console.log('Object values:', Object.values(data));
                    return data;
                } else {
                    console.log('Direct value returned:', data);
                    return data; // Direct ID value
                }
            } else {
                console.error(`=== ${role.toUpperCase()} API ERROR ===`);
                console.error('Response status:', response.status);
                const errorText = await response.text();
                console.error('Error response text:', errorText);

                // Try alternative approaches for 404 errors
                if (response.status === 404 && role === 'Doctor') {
                    console.log('Trying alternative username formats for doctor...');
                    const alternativeUsernames = [
                        username.toLowerCase(),
                        username.toUpperCase(),
                        username.trim(),
                        username.trim().toLowerCase()
                    ];

                    for (const altUsername of alternativeUsernames) {
                        if (altUsername !== username) {
                            try {
                                const altUrl = `https://localhost:7283/api/Doctors/GetDoctorIdByUsername?username=${encodeURIComponent(altUsername)}`;
                                console.log('Trying alternative username:', altUsername, 'URL:', altUrl);

                                const altResponse = await fetch(altUrl, {
                                    headers: {
                                        'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                                        'Content-Type': 'application/json'
                                    }
                                });

                                if (altResponse.ok) {
                                    const altData = await altResponse.json();
                                    console.log('Alternative username SUCCESS:', altData);
                                    return altData;
                                }
                            } catch (altError) {
                                console.log('Alternative username failed:', altError.message);
                            }
                        }
                    }
                }

                return null;
            }
        } catch (error) {
            console.error(`=== ${role.toUpperCase()} NETWORK ERROR ===`);
            console.error('Network error:', error.message);
            console.error('Full error:', error);
            return null;
        }
    };

    // const login = (e) => {
    //     e.preventDefault();
    //     const user = {
    //         username: username,
    //         password: password,
    //         role: "",
    //         token: ""
    //     };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage("");
        setMessageType("");

        const user = {
            username: username,
            password: password,
            role: "",
            token: "",
        };

        const requestOptions = {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user),
        };

        try {
            const response = await fetch("https://localhost:7283/Login", requestOptions);
            if (response.ok) {
                const data = await response.json();
                sessionStorage.setItem("token", data.token);
                sessionStorage.setItem("username", data.username);
                sessionStorage.setItem("userId", data.userId);
                sessionStorage.setItem("role", data.role);

                setMessage(`Login successful! Welcome back, ${data.username}`);
                setMessageType("success");
                setLoggedin(true);

                // Fetch userId based on the user's role
                const userIdData = await fetchUserId(data.role);
                console.log('Final userId data:', userIdData);
                console.log('Final userId data type:', typeof userIdData);

                let userId = null;

                // Store the specific ID in sessionStorage based on role
                if (userIdData !== null && userIdData !== undefined) {
                    console.log('=== PROCESSING USER ID DATA ===');
                    console.log('userIdData:', userIdData);
                    console.log('userIdData type:', typeof userIdData);

                    if (data.role === 'Doctor') {
                        // Handle different response formats for doctors
                        if (typeof userIdData === 'object' && userIdData !== null) {
                            // Try multiple possible property names
                            userId = userIdData.doctorId ||
                                    userIdData.userId ||
                                    userIdData.id ||
                                    userIdData.DoctorId ||
                                    userIdData.UserId ||
                                    userIdData.Id ||
                                    userIdData.doctor_id ||
                                    userIdData.user_id;

                            console.log('Extracted doctorId from object:', userId);
                            console.log('Available object properties:', Object.keys(userIdData));
                            console.log('Object values:', Object.values(userIdData));
                        } else {
                            userId = userIdData; // Direct ID value
                            console.log('Using direct doctorId value:', userId);
                        }

                        // Validate the userId
                        if (userId && userId !== 'null' && userId !== 'undefined' && userId !== '') {
                            sessionStorage.setItem("doctorId", userId);
                            console.log('✅ Successfully stored doctorId in sessionStorage:', userId);
                        } else {
                            console.error('❌ Invalid doctorId extracted:', userId);
                            userId = 'unknown';
                        }

                    } else if (data.role === 'Patient') {
                        // Handle different response formats for patients
                        if (typeof userIdData === 'object' && userIdData !== null) {
                            userId = userIdData.patientId ||
                                    userIdData.userId ||
                                    userIdData.id ||
                                    userIdData.PatientId ||
                                    userIdData.UserId ||
                                    userIdData.Id ||
                                    userIdData.patient_id ||
                                    userIdData.user_id;

                            console.log('Extracted patientId from object:', userId);
                        } else {
                            userId = userIdData; // Direct ID value
                            console.log('Using direct patientId value:', userId);
                        }

                        // Validate the userId
                        if (userId && userId !== 'null' && userId !== 'undefined' && userId !== '') {
                            sessionStorage.setItem("patientId", userId);
                            console.log('✅ Successfully stored patientId in sessionStorage:', userId);
                        } else {
                            console.error('❌ Invalid patientId extracted:', userId);
                            userId = 'unknown';
                        }
                    }
                } else {
                    console.error('❌ Failed to fetch user ID - userIdData is null/undefined');
                    console.error('Setting userId to unknown');
                    userId = 'unknown';
                }

                // Add a small delay to show the success message before redirecting
                setTimeout(() => {
                    switch (data.role) {
                        case 'Admin':
                            window.location.href = `/admin-dashboard`;
                            break;
                        case 'Doctor':
                            window.location.href = `/doctor-dashboard/${userId}`;
                            break;
                        case 'Patient':
                            window.location.href = `/patient-dashboard/${userId}`;
                            break;
                        default:
                            console.log("Unknown role");
                            setMessage("Unknown user role. Please contact administrator.");
                            setMessageType("error");
                    }
                }, 1500); // 1.5 second delay to show success message
            } else {
                setMessage("Invalid username or password. Please try again.");
                setMessageType("error");
            }
        } catch (error) {
            console.error(error.response?.data || error.message);
            setMessage(error.response?.data || "Login failed. Please check your connection and try again.");
            setMessageType("error");
            setLoggedin(false);
        } finally {
            setIsLoading(false);
        }
    };


    //     axios.post("http://localhost:5244/Login", user)
    //         .then(res => {
    //             sessionStorage.setItem("token", res.data.token);
    //             sessionStorage.setItem("username", res.data.username);
    //             alert("Login success - " + res.data.username);
    //             setLoggedin(true);
    //         })
    //         .catch(err => {
    //             console.error(err.response.data); // Log the error response data
    //             alert(err.response.data);
    //             setLoggedin(false);
    //         });
    // };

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
                        <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to="/register">
                            <i className="fas fa-user-plus me-2"></i>
                            Register
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Main Login Section */}
            <div className="flex-grow-1 d-flex align-items-center justify-content-center login-main-section">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-5 col-md-7 col-sm-9">
                            <div className="card border-0 shadow-lg login-card">
                                <div className="card-body p-5">
                                    {/* Header Section */}
                                    <div className="text-center mb-4">
                                        <div className="login-icon-wrapper mb-3">
                                            <i className="fas fa-sign-in-alt login-icon"></i>
                                        </div>
                                        <h1 className="display-5 fw-bold text-primary mb-2">Welcome Back</h1>
                                        <p className="text-muted">Sign in to access your MediFlow account</p>
                                    </div>

                                    {/* Message Display */}
                                    {message && (
                                        <div className={`alert ${messageType === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center mb-4`} role="alert">
                                            <i className={`fas ${messageType === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'} me-2`}></i>
                                            <div>{message}</div>
                                        </div>
                                    )}

                                    {/* Login Form */}
                                    <form onSubmit={handleSubmit} className="login-form">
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
                                                required
                                            />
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
                                        </div>

                                        {/* Login Button */}
                                        <div className="d-grid mb-4">
                                            <button
                                                type="submit"
                                                className="btn btn-primary btn-lg rounded-pill shadow-sm login-btn"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                        Signing In...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fas fa-sign-in-alt me-2"></i>
                                                        Sign In
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        {/* Forgot Password Link */}
                                        <div className="text-center mb-3">
                                            <Link
                                                to='/forgot_password'
                                                className="text-primary text-decoration-none fw-semibold"
                                            >
                                                <i className="fas fa-key me-1"></i>
                                                Forgot Password?
                                            </Link>
                                        </div>

                                        {/* Register Link */}
                                        <div className="text-center">
                                            <p className="text-muted mb-0">
                                                Don't have an account?
                                                <Link to='/register' className="text-primary text-decoration-none fw-semibold ms-1">
                                                    Create Account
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
            <Outlet />
        </div>
    );
}

export default Login;



