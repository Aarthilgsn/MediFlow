/**
 * MediFlow HMS - Feedback Page Wrapper
 * 
 * Page wrapper for feedback components with appropriate navbar
 * Handles different user roles and feedback interfaces
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React from 'react';
import { useParams } from 'react-router-dom';
import FeedbackModule from './FeedbackModule';
import AdminFeedbackManagement from './AdminFeedbackManagement';
import PatientNavbar from '../../NavBar/navbar-patient';
import DoctorNavbar from '../../NavBar/navbar-doctor';
import AdminNavbar from '../../NavBar/navbar';

const FeedbackPage = ({ userRole, isAdminManagement = false }) => {
    const { patientId, doctorId } = useParams();

    // Determine which navbar to use based on user role
    const renderNavbar = () => {
        switch (userRole) {
            case 'Patient':
                return <PatientNavbar />;
            case 'Doctor':
                return <DoctorNavbar />;
            case 'Admin':
                return <AdminNavbar />;
            default:
                return <AdminNavbar />;
        }
    };

    // Get role-specific theme
    const getRoleTheme = () => {
        switch (userRole) {
            case 'Admin':
                return {
                    primary: '#0F828C',
                    secondary: '#78B9B5',
                    icon: 'fas fa-user-shield',
                    title: isAdminManagement ? 'Feedback Management' : 'Admin Feedback Center'
                };
            case 'Doctor':
                return {
                    primary: '#0F828C',
                    secondary: '#78B9B5',
                    icon: 'fas fa-user-md',
                    title: 'Doctor Feedback Center'
                };
            case 'Patient':
                return {
                    primary: '#17a2b8',
                    secondary: '#20c997',
                    icon: 'fas fa-user-injured',
                    title: 'Patient Feedback Center'
                };
            default:
                return {
                    primary: '#0F828C',
                    secondary: '#78B9B5',
                    icon: 'fas fa-comment',
                    title: 'Feedback Center'
                };
        }
    };

    const theme = getRoleTheme();

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            {renderNavbar()}
            
            {/* Main Content */}
            <main className="flex-grow-1 pt-5">
                <div className="container py-5">
                    <div className="row">
                        <div className="col-12">
                            
                            {/* Page Header */}
                            <div className="text-center mb-5">
                                <div className="page-icon mx-auto mb-4" style={{ background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)` }}>
                                    <i className={theme.icon}></i>
                                </div>
                                <h1 className="display-5 fw-bold mb-3" style={{ background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                    {theme.title}
                                </h1>
                                <p className="lead text-muted mb-0">
                                    {isAdminManagement 
                                        ? 'Monitor and manage all user feedback across the system'
                                        : 'Share your experience and help us improve our services'
                                    }
                                </p>
                                <div className="page-divider mx-auto mt-3" style={{ background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)` }}></div>
                            </div>

                            {/* Feedback Component */}
                            {isAdminManagement ? (
                                <AdminFeedbackManagement />
                            ) : (
                                <FeedbackModule userRole={userRole} showUserFeedback={true} />
                            )}

                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default FeedbackPage;
