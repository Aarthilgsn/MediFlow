/**
 * MediFlow HMS - Loading Spinner Component
 * 
 * This component displays a professional loading spinner with the MediFlow branding
 * while components are being lazy loaded or during async operations.
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React from 'react';

const LoadingSpinner = ({ 
    size = 'large', 
    message = 'Loading...', 
    fullScreen = true,
    showLogo = true 
}) => {
    const spinnerSizes = {
        small: '2rem',
        medium: '3rem',
        large: '4rem'
    };

    const containerClasses = fullScreen 
        ? 'min-vh-100 d-flex align-items-center justify-content-center bg-light'
        : 'd-flex align-items-center justify-content-center p-4';

    return (
        <div className={containerClasses}>
            <div className="text-center">
                {/* Logo Section */}
                {showLogo && (
                    <div className="mb-4">
                        <div className="loading-logo mx-auto mb-3" style={{
                            width: '80px',
                            height: '80px',
                            background: 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            animation: 'pulse 2s infinite'
                        }}>
                            <i className="fas fa-heartbeat text-white" style={{ fontSize: '2rem' }}></i>
                        </div>
                        <h4 className="fw-bold text-dark mb-0">MediFlow HMS</h4>
                        <p className="text-muted small mb-0">Hospital Management System</p>
                    </div>
                )}

                {/* Spinner */}
                <div className="mb-3">
                    <div 
                        className="spinner-border text-primary"
                        style={{ 
                            width: spinnerSizes[size], 
                            height: spinnerSizes[size],
                            borderWidth: '0.3rem'
                        }}
                        role="status"
                    >
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>

                {/* Loading Message */}
                <p className="text-muted mb-0 fw-medium">{message}</p>

                {/* Loading Dots Animation */}
                <div className="loading-dots mt-2">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                </div>
            </div>

            {/* Inline Styles for Animations */}
            <style>{`
                @keyframes pulse {
                    0% {
                        transform: scale(1);
                        opacity: 1;
                    }
                    50% {
                        transform: scale(1.05);
                        opacity: 0.8;
                    }
                    100% {
                        transform: scale(1);
                        opacity: 1;
                    }
                }

                .loading-dots {
                    display: inline-flex;
                    gap: 0.25rem;
                }

                .dot {
                    width: 0.5rem;
                    height: 0.5rem;
                    background-color: #0F828C;
                    border-radius: 50%;
                    animation: loadingDots 1.4s infinite ease-in-out both;
                }

                .dot:nth-child(1) {
                    animation-delay: -0.32s;
                }

                .dot:nth-child(2) {
                    animation-delay: -0.16s;
                }

                @keyframes loadingDots {
                    0%, 80%, 100% {
                        transform: scale(0);
                        opacity: 0.5;
                    }
                    40% {
                        transform: scale(1);
                        opacity: 1;
                    }
                }

                .spinner-border {
                    border-color: #0F828C;
                    border-right-color: transparent;
                }
            `}</style>
        </div>
    );
};

// Compact version for inline loading
export const CompactSpinner = ({ message = 'Loading...' }) => (
    <LoadingSpinner 
        size="small" 
        message={message} 
        fullScreen={false} 
        showLogo={false} 
    />
);

// Page loading version
export const PageSpinner = ({ message = 'Loading page...' }) => (
    <LoadingSpinner 
        size="large" 
        message={message} 
        fullScreen={true} 
        showLogo={true} 
    />
);

export default LoadingSpinner;
