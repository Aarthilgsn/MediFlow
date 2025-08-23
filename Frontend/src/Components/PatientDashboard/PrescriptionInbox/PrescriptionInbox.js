/**
 * MediFlow HMS - Patient Prescription Inbox
 * 
 * Component for patients to view received prescription notifications
 * and securely download prescription PDFs
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../../NavBar/navbar-patient';
import PrescriptionInboxService from './PrescriptionInboxService';
import './PrescriptionInbox.css';

const PrescriptionInbox = () => {
    const { patientId } = useParams();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadingId, setDownloadingId] = useState(null);
    const [filterType, setFilterType] = useState('all'); // all, unread, prescription

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            console.log('Fetching notifications...');

            // Debug: Check if token exists
            const token = sessionStorage.getItem('token');
            console.log('Token exists:', !!token);

            const data = await PrescriptionInboxService.getNotifications();
            console.log('Notifications received:', data);
            setNotifications(data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
            console.error('Error details:', error.response?.data);
            setError(`Failed to load prescription notifications: ${error.response?.data?.message || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const clearMessages = () => {
        setError('');
        setSuccessMessage('');
    };

    const handleDownloadPDF = async (notification) => {
        if (!notification.link) {
            setError('Download link not available for this prescription.');
            return;
        }

        // Extract appointment ID from link (e.g., "/api/Prescription/123/pdf")
        const appointmentIdMatch = notification.link.match(/\/(\d+)\/pdf$/);
        if (!appointmentIdMatch) {
            setError('Invalid prescription download link.');
            return;
        }

        const appointmentId = appointmentIdMatch[1];
        setIsDownloading(true);
        setDownloadingId(notification.notificationId);
        clearMessages();

        try {
            await PrescriptionInboxService.downloadPrescriptionPDF(appointmentId);
            setSuccessMessage('Prescription PDF downloaded successfully!');
            
            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);

        } catch (error) {
            console.error('Error downloading prescription PDF:', error);
            setError(
                error.response?.data?.message || 
                'Failed to download prescription PDF. Please try again.'
            );
        } finally {
            setIsDownloading(false);
            setDownloadingId(null);
        }
    };

    const handleMarkAsRead = async (notificationId) => {
        try {
            await PrescriptionInboxService.markNotificationAsRead(notificationId);
            
            // Update local state
            setNotifications(prev => 
                prev.map(notif => 
                    notif.notificationId === notificationId 
                        ? { ...notif, isRead: true }
                        : notif
                )
            );
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const filteredNotifications = notifications.filter(notification => {
        switch (filterType) {
            case 'unread':
                return !notification.isRead;
            case 'prescription':
                return notification.title.toLowerCase().includes('prescription');
            default:
                return true;
        }
    });

    const unreadCount = notifications.filter(n => !n.isRead).length;

    if (loading) {
        return (
            <div className="min-vh-100 d-flex flex-column bg-light">
                <Navbar />
                <main className="flex-grow-1 d-flex align-items-center justify-content-center">
                    <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3 text-muted">Loading prescription inbox...</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <Navbar />
            
            {/* Main Content */}
            <main className="flex-grow-1 pt-5">
                <div className="container py-5">
                    <div className="row">
                        <div className="col-12">
                            
                            {/* Page Header */}
                            <div className="text-center mb-5">
                                <div className="page-icon mx-auto mb-4">
                                    <i className="fas fa-inbox"></i>
                                </div>
                                <h1 className="display-5 fw-bold text-gradient mb-3">
                                    Prescription Inbox
                                </h1>
                                <p className="lead text-muted mb-0">
                                    View and download your prescription notifications
                                </p>
                                <div className="page-divider mx-auto mt-3"></div>
                            </div>

                            {/* Success Message */}
                            {successMessage && (
                                <div className="row mb-4">
                                    <div className="col-12">
                                        <div className="alert border-0 rounded-3" 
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
                                                        <i className="fas fa-download me-2"></i>
                                                        Success!
                                                    </h6>
                                                    <p className="mb-0 text-success">{successMessage}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Error Message */}
                            {error && (
                                <div className="row mb-4">
                                    <div className="col-12">
                                        <div className="alert border-0 rounded-3" 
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
                                                    <p className="mb-0 text-danger">{error}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Filter Controls */}
                            <div className="row mb-4">
                                <div className="col-lg-6">
                                    <div className="d-flex align-items-center">
                                        <i className="fas fa-bell text-primary me-2"></i>
                                        <span className="fw-medium me-3">Filter Notifications:</span>
                                        <select
                                            className="form-select form-select-sm"
                                            style={{ maxWidth: '200px' }}
                                            value={filterType}
                                            onChange={(e) => setFilterType(e.target.value)}
                                        >
                                            <option value="all">All Notifications</option>
                                            <option value="unread">Unread Only ({unreadCount})</option>
                                            <option value="prescription">Prescriptions Only</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="col-lg-6 text-lg-end">
                                    <button
                                        className="btn btn-outline-primary btn-sm"
                                        onClick={fetchNotifications}
                                        disabled={loading}
                                    >
                                        <i className="fas fa-sync-alt me-2"></i>
                                        Refresh
                                    </button>
                                </div>
                            </div>

                            {/* Notifications List */}
                            <div className="row g-4">
                                {filteredNotifications.length > 0 ? (
                                    filteredNotifications.map(notification => (
                                        <div key={notification.notificationId} className="col-12">
                                            <div className={`notification-card h-100 ${!notification.isRead ? 'unread' : ''}`}>
                                                <div className="card-body">
                                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                                        <div className="d-flex align-items-center">
                                                            <div className="notification-icon me-3">
                                                                <i className="fas fa-prescription-bottle"></i>
                                                            </div>
                                                            <div>
                                                                <h5 className="mb-1 fw-semibold">{notification.title}</h5>
                                                                <small className="text-muted">
                                                                    {new Date(notification.createdAt).toLocaleString()}
                                                                </small>
                                                            </div>
                                                        </div>
                                                        {!notification.isRead && (
                                                            <span className="badge bg-primary">New</span>
                                                        )}
                                                    </div>
                                                    
                                                    <p className="text-muted mb-3">{notification.message}</p>
                                                    
                                                    <div className="d-flex gap-2">
                                                        {notification.link && (
                                                            <button
                                                                className="btn btn-sm"
                                                                style={{
                                                                    background: 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)',
                                                                    border: 'none',
                                                                    color: 'white'
                                                                }}
                                                                onClick={() => handleDownloadPDF(notification)}
                                                                disabled={isDownloading && downloadingId === notification.notificationId}
                                                            >
                                                                {isDownloading && downloadingId === notification.notificationId ? (
                                                                    <>
                                                                        <div className="spinner-border spinner-border-sm me-2" role="status">
                                                                            <span className="visually-hidden">Loading...</span>
                                                                        </div>
                                                                        Downloading...
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <i className="fas fa-download me-2"></i>
                                                                        Download PDF
                                                                    </>
                                                                )}
                                                            </button>
                                                        )}
                                                        {!notification.isRead && (
                                                            <button
                                                                className="btn btn-outline-secondary btn-sm"
                                                                onClick={() => handleMarkAsRead(notification.notificationId)}
                                                            >
                                                                <i className="fas fa-check me-2"></i>
                                                                Mark as Read
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-12">
                                        <div className="no-notifications-card text-center py-5">
                                            <div className="no-notifications-icon mb-3">
                                                <i className="fas fa-inbox"></i>
                                            </div>
                                            <h4 className="text-muted mb-2">No Notifications Found</h4>
                                            <p className="text-muted mb-4">
                                                {filterType === 'unread' 
                                                    ? 'You have no unread notifications.' 
                                                    : 'You haven\'t received any prescription notifications yet.'}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PrescriptionInbox;
