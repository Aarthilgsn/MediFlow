import React from 'react';
import './LogoutModal.css';

const LogoutModal = ({ isOpen, onConfirm, onCancel, username }) => {
    if (!isOpen) return null;

    const handleConfirm = () => {
        // Clear all session storage items
        sessionStorage.removeItem("user");
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('username');
        sessionStorage.removeItem('userId');
        sessionStorage.removeItem('role');
        sessionStorage.removeItem('doctorId');
        sessionStorage.removeItem('patientId');
        
        // Call the confirm callback
        onConfirm();
        
        // Redirect to home page
        window.location.href = "/";
    };

    return (
        <div className="logout-modal-overlay" onClick={onCancel}>
            <div className="logout-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="logout-modal-header">
                    <div className="logout-icon-wrapper">
                        <i className="fas fa-sign-out-alt logout-icon"></i>
                    </div>
                    <h4 className="logout-modal-title">Confirm Logout</h4>
                </div>
                
                <div className="logout-modal-body">
                    <p className="logout-message">
                        Are you sure you want to log out{username ? ` as ${username}` : ''}?
                    </p>
                    <p className="logout-submessage">
                        You will need to sign in again to access your dashboard.
                    </p>
                </div>
                
                <div className="logout-modal-footer">
                    <button 
                        type="button" 
                        className="btn btn-secondary logout-cancel-btn"
                        onClick={onCancel}
                    >
                        <i className="fas fa-times me-2"></i>
                        Cancel
                    </button>
                    <button 
                        type="button" 
                        className="btn btn-danger logout-confirm-btn"
                        onClick={handleConfirm}
                    >
                        <i className="fas fa-sign-out-alt me-2"></i>
                        Yes, Logout
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LogoutModal;
