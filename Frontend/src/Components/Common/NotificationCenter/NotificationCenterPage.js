/**
 * MediFlow HMS - Notification Center Page Wrapper
 * 
 * Page wrapper for NotificationCenter component with appropriate navbar
 * Handles different user roles and navbar integration
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React from 'react';
import { useParams } from 'react-router-dom';
import NotificationCenter from './NotificationCenter';
import PatientNavbar from '../../NavBar/navbar-patient';
import DoctorNavbar from '../../NavBar/navbar-doctor';
import AdminNavbar from '../../NavBar/navbar';

const NotificationCenterPage = ({ userRole }) => {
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
                                <div className="page-icon mx-auto mb-4">
                                    <i className="fas fa-bell"></i>
                                </div>
                                <h1 className="display-5 fw-bold text-gradient mb-3">
                                    Notification Center
                                </h1>
                                <p className="lead text-muted mb-0">
                                    Manage your notifications and stay updated
                                </p>
                                <div className="page-divider mx-auto mt-3"></div>
                            </div>

                            {/* Notification Center Component */}
                            <NotificationCenter userRole={userRole} />

                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default NotificationCenterPage;
