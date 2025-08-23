// JavaScript source code
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Login.css'

const ResetPassword = () => {
    const [username, setUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [usernameError, setUsernameError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState(""); // "success" or "error"
    const [isLoading, setIsLoading] = useState(false);


    // Function to validate username input
    const validateUsername = () => {
        setUsernameError(username.length < 3 || username.length > 20 ? "Username must be between 3 and 20 characters long." : "");
    }

    // Function to validate password input
    const validatePassword = () => {
        setPasswordError(newPassword.length < 6 || newPassword.length > 20 ? "Password must be between 6 and 20 characters long." : "");
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage("");
        setMessageType("");

        if (newPassword !== confirmPassword) {
            setMessage('Passwords do not match');
            setMessageType('error');
            setIsLoading(false);
            return;
        }

        try {
            const response = await axios.put('https://localhost:7283/api/User/reset-password', {
                username,
                newPassword,
            });
            console.log(response.data); // Log the response data
            setMessage(response.data || 'Password reset successful!');
            setMessageType('success');

            // Clear form after successful reset
            setTimeout(() => {
                setUsername('');
                setNewPassword('');
                setConfirmPassword('');
                setMessage('');
                setMessageType('');
            }, 3000);

        } catch (error) {
            console.error(error.response?.data || error.message); // Log the error response data
            setMessage(error.response?.data || 'Password reset failed. Please try again.');
            setMessageType('error');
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

            {/* Main Reset Password Section */}
            <div className="flex-grow-1 d-flex align-items-center justify-content-center login-main-section">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-5 col-md-7 col-sm-9">
                            <div className="card border-0 shadow-lg login-card">
                                <div className="card-body p-5">
                                    {/* Header Section */}
                                    <div className="text-center mb-4">
                                        <div className="login-icon-wrapper mb-3">
                                            <i className="fas fa-key login-icon"></i>
                                        </div>
                                        <h1 className="display-5 fw-bold text-primary mb-2">Reset Password</h1>
                                        <p className="text-muted">Enter your username and new password</p>
                                    </div>

                                    {/* Message Display */}
                                    {message && (
                                        <div className={`alert ${messageType === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center mb-4`} role="alert">
                                            <i className={`fas ${messageType === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'} me-2`}></i>
                                            <div>{message}</div>
                                        </div>
                                    )}

                                    {/* Reset Password Form */}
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
                                                onBlur={validateUsername}
                                                required
                                            />
                                            {usernameError && <div className="text-danger mt-2 small">{usernameError}</div>}
                                        </div>

                                        {/* New Password Field */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-lock text-primary me-2"></i>
                                                New Password
                                            </label>
                                            <div className="position-relative">
                                                <input
                                                    className="form-control form-control-lg border-0 shadow-sm pe-5"
                                                    type={showNewPassword ? "text" : "password"}
                                                    placeholder="Enter new password"
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    onBlur={validatePassword}
                                                />
                                                <button
                                                    type="button"
                                                    className="password-toggle-btn position-absolute top-50 end-0 translate-middle-y me-3"
                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                    style={{zIndex: 10}}
                                                    title={showNewPassword ? "Hide password" : "Show password"}
                                                >
                                                    <i className={`fas ${showNewPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                                </button>
                                            </div>
                                            {passwordError && <div className="text-danger mt-2 small">{passwordError}</div>}
                                        </div>

                                        {/* Confirm Password Field */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-lock text-primary me-2"></i>
                                                Confirm Password
                                            </label>
                                            <div className="position-relative">
                                                <input
                                                    className="form-control form-control-lg border-0 shadow-sm pe-5"
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    placeholder="Confirm new password"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                />
                                                <button
                                                    type="button"
                                                    className="password-toggle-btn position-absolute top-50 end-0 translate-middle-y me-3"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    style={{zIndex: 10}}
                                                    title={showConfirmPassword ? "Hide password" : "Show password"}
                                                >
                                                    <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Reset Password Button */}
                                        <div className="d-grid mb-4">
                                            <button
                                                type="submit"
                                                className="btn btn-primary btn-lg rounded-pill shadow-sm login-btn"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                        Resetting Password...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fas fa-key me-2"></i>
                                                        Reset Password
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        {/* Back to Login Link */}
                                        <div className="text-center">
                                            <p className="text-muted mb-0">
                                                Remember your password?
                                                <Link to='/login' className="text-primary text-decoration-none fw-semibold ms-1">
                                                    Back to Login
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
};

export default ResetPassword;