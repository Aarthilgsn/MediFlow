/**
 * MediFlow HMS - Error Boundary Component
 * 
 * This component catches JavaScript errors anywhere in the child component tree,
 * logs those errors, and displays a fallback UI instead of the component tree that crashed.
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        // Log the error to console and error reporting service
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        
        this.setState({
            error: error,
            errorInfo: errorInfo
        });

        // You can also log the error to an error reporting service here
        // Example: logErrorToService(error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            // Fallback UI
            return (
                <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
                    <div className="container">
                        <div className="row justify-content-center">
                            <div className="col-lg-6 col-md-8">
                                <div className="card shadow-lg border-0">
                                    <div className="card-body text-center p-5">
                                        {/* Error Icon */}
                                        <div className="mb-4">
                                            <div className="error-icon mx-auto mb-3" style={{
                                                width: '80px',
                                                height: '80px',
                                                background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
                                                borderRadius: '50%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}>
                                                <i className="fas fa-exclamation-triangle text-white" style={{ fontSize: '2rem' }}></i>
                                            </div>
                                        </div>

                                        {/* Error Message */}
                                        <h2 className="h4 fw-bold text-dark mb-3">
                                            Oops! Something went wrong
                                        </h2>
                                        <p className="text-muted mb-4">
                                            We're sorry, but something unexpected happened. Our team has been notified and is working to fix this issue.
                                        </p>

                                        {/* Action Buttons */}
                                        <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center">
                                            <button 
                                                className="btn btn-primary px-4"
                                                onClick={() => window.location.reload()}
                                            >
                                                <i className="fas fa-redo me-2"></i>
                                                Reload Page
                                            </button>
                                            <button 
                                                className="btn btn-outline-secondary px-4"
                                                onClick={() => window.location.href = '/'}
                                            >
                                                <i className="fas fa-home me-2"></i>
                                                Go Home
                                            </button>
                                        </div>

                                        {/* Error Details (Development Mode) */}
                                        {process.env.NODE_ENV === 'development' && this.state.error && (
                                            <details className="mt-4 text-start">
                                                <summary className="btn btn-link text-decoration-none p-0">
                                                    <small>Show Error Details (Development Mode)</small>
                                                </summary>
                                                <div className="mt-3 p-3 bg-light rounded">
                                                    <h6 className="text-danger">Error:</h6>
                                                    <pre className="small text-wrap">
                                                        {this.state.error && this.state.error.toString()}
                                                    </pre>
                                                    <h6 className="text-danger mt-3">Component Stack:</h6>
                                                    <pre className="small text-wrap">
                                                        {this.state.errorInfo.componentStack}
                                                    </pre>
                                                </div>
                                            </details>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        // If no error, render children normally
        return this.props.children;
    }
}

export default ErrorBoundary;
