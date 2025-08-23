/**
 * MediFlow HMS - Universal Notification Center
 * 
 * Reusable notification center component for all dashboards
 * Supports Admin, Doctor, and Patient roles with consistent styling
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import NotificationService from './NotificationService';
import './NotificationCenter.css';

const NotificationCenter = ({ userRole, navbar }) => {
    const { patientId, doctorId } = useParams();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [filterType, setFilterType] = useState('all'); // all, unread, today, prescription
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [lastRefresh, setLastRefresh] = useState(new Date());

    // Real-time update interval (30 seconds)
    const REFRESH_INTERVAL = 30000;

    useEffect(() => {
        fetchNotifications();
        
        // Set up real-time updates
        const interval = setInterval(() => {
            fetchNotifications(true); // Silent refresh
        }, REFRESH_INTERVAL);

        return () => clearInterval(interval);
    }, []);

    const fetchNotifications = async (silent = false) => {
        try {
            if (!silent) {
                setLoading(true);
                setError('');
            } else {
                setIsRefreshing(true);
            }

            const data = await NotificationService.getNotifications();
            setNotifications(data);
            setLastRefresh(new Date());
            
        } catch (error) {
            console.error('Error fetching notifications:', error);
            if (!silent) {
                setError(`Failed to load notifications: ${error.response?.data?.message || error.message}`);
            }
        } finally {
            if (!silent) {
                setLoading(false);
            } else {
                setIsRefreshing(false);
            }
        }
    };

    const clearMessages = () => {
        setError('');
        setSuccessMessage('');
    };

    const handleMarkAsRead = async (notificationId) => {
        try {
            await NotificationService.markNotificationAsRead(notificationId);
            
            // Update local state
            setNotifications(prev => 
                prev.map(notif => 
                    notif.notificationId === notificationId 
                        ? { ...notif, isRead: true }
                        : notif
                )
            );

            setSuccessMessage('Notification marked as read');
            setTimeout(() => setSuccessMessage(''), 2000);
            
        } catch (error) {
            console.error('Error marking notification as read:', error);
            setError('Failed to mark notification as read');
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            const unreadNotifications = notifications.filter(n => !n.isRead);
            
            for (const notification of unreadNotifications) {
                await NotificationService.markNotificationAsRead(notification.notificationId);
            }
            
            // Update local state
            setNotifications(prev => 
                prev.map(notif => ({ ...notif, isRead: true }))
            );

            setSuccessMessage(`Marked ${unreadNotifications.length} notifications as read`);
            setTimeout(() => setSuccessMessage(''), 3000);
            
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            setError('Failed to mark all notifications as read');
        }
    };

    const handleRefresh = async () => {
        clearMessages();
        await fetchNotifications();
    };

    const filteredNotifications = NotificationService.filterNotifications(notifications, filterType);
    const unreadCount = notifications.filter(n => !n.isRead).length;
    const todayCount = NotificationService.filterNotifications(notifications, 'today').length;

    // Get role-specific styling
    const getRoleTheme = () => {
        switch (userRole) {
            case 'Admin':
                return {
                    primary: '#0F828C',
                    secondary: '#78B9B5',
                    icon: 'fas fa-user-shield',
                    title: 'Admin Notifications'
                };
            case 'Doctor':
                return {
                    primary: '#0F828C',
                    secondary: '#78B9B5',
                    icon: 'fas fa-user-md',
                    title: 'Doctor Notifications'
                };
            case 'Patient':
                return {
                    primary: '#0F828C',
                    secondary: '#78B9B5',
                    icon: 'fas fa-user-injured',
                    title: 'Patient Notifications'
                };
            default:
                return {
                    primary: '#0F828C',
                    secondary: '#78B9B5',
                    icon: 'fas fa-bell',
                    title: 'Notifications'
                };
        }
    };

    const theme = getRoleTheme();

    if (loading) {
        return (
            <div className="notification-center-loading">
                <div className="text-center py-5">
                    <div className="spinner-border" style={{ color: theme.primary }} role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading notifications...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="notification-center">
            {/* Header */}
            <div className="notification-header">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="d-flex align-items-center">
                        <div className="notification-header-icon me-3" style={{ background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)` }}>
                            <i className={theme.icon}></i>
                        </div>
                        <div>
                            <h4 className="mb-1 fw-bold" style={{ color: theme.primary }}>{theme.title}</h4>
                            <small className="text-muted">
                                Last updated: {lastRefresh.toLocaleTimeString()}
                                {isRefreshing && <span className="ms-2"><i className="fas fa-sync-alt fa-spin"></i></span>}
                            </small>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={handleRefresh}
                            disabled={loading || isRefreshing}
                        >
                            <i className="fas fa-sync-alt me-2"></i>
                            Refresh
                        </button>
                        {unreadCount > 0 && (
                            <button
                                className="btn btn-sm"
                                style={{ 
                                    background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                                    border: 'none',
                                    color: 'white'
                                }}
                                onClick={handleMarkAllAsRead}
                            >
                                <i className="fas fa-check-double me-2"></i>
                                Mark All Read
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Statistics */}
            <div className="row g-3 mb-4">
                <div className="col-md-3">
                    <div className="notification-stat-card">
                        <div className="stat-icon bg-primary">
                            <i className="fas fa-bell"></i>
                        </div>
                        <div className="stat-content">
                            <h5 className="stat-number">{notifications.length}</h5>
                            <p className="stat-label">Total</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="notification-stat-card">
                        <div className="stat-icon bg-warning">
                            <i className="fas fa-exclamation-circle"></i>
                        </div>
                        <div className="stat-content">
                            <h5 className="stat-number">{unreadCount}</h5>
                            <p className="stat-label">Unread</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="notification-stat-card">
                        <div className="stat-icon bg-info">
                            <i className="fas fa-calendar-day"></i>
                        </div>
                        <div className="stat-content">
                            <h5 className="stat-number">{todayCount}</h5>
                            <p className="stat-label">Today</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="notification-stat-card">
                        <div className="stat-icon bg-success">
                            <i className="fas fa-prescription-bottle"></i>
                        </div>
                        <div className="stat-content">
                            <h5 className="stat-number">
                                {notifications.filter(n => NotificationService.isPrescriptionNotification(n)).length}
                            </h5>
                            <p className="stat-label">Prescriptions</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Success Message */}
            {successMessage && (
                <div className="alert border-0 rounded-3 mb-4" 
                     style={{ 
                         background: 'linear-gradient(135deg, rgba(40, 167, 69, 0.1) 0%, rgba(40, 167, 69, 0.05) 100%)',
                         borderLeft: '4px solid #28a745'
                     }}>
                    <div className="d-flex align-items-center">
                        <i className="fas fa-check-circle text-success me-3 fs-5"></i>
                        <span className="text-success fw-medium">{successMessage}</span>
                    </div>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="alert border-0 rounded-3 mb-4" 
                     style={{ 
                         background: 'linear-gradient(135deg, rgba(220, 53, 69, 0.1) 0%, rgba(220, 53, 69, 0.05) 100%)',
                         borderLeft: '4px solid #dc3545'
                     }}>
                    <div className="d-flex align-items-center">
                        <i className="fas fa-exclamation-triangle text-danger me-3 fs-5"></i>
                        <span className="text-danger fw-medium">{error}</span>
                    </div>
                </div>
            )}

            {/* Filter Controls */}
            <div className="notification-filters mb-4">
                <div className="d-flex align-items-center gap-3">
                    <span className="fw-medium text-muted">Filter:</span>
                    <div className="btn-group" role="group">
                        {['all', 'unread', 'today', 'prescription'].map(filter => (
                            <button
                                key={filter}
                                type="button"
                                className={`btn btn-sm ${filterType === filter ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFilterType(filter)}
                            >
                                {filter.charAt(0).toUpperCase() + filter.slice(1)}
                                {filter === 'unread' && unreadCount > 0 && (
                                    <span className="badge bg-warning text-dark ms-2">{unreadCount}</span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Notifications List */}
            <div className="notifications-list">
                {filteredNotifications.length > 0 ? (
                    <div className="row g-3">
                        {filteredNotifications.map(notification => (
                            <div key={notification.notificationId} className="col-12">
                                <div className={`notification-item ${!notification.isRead ? 'unread' : ''}`}>
                                    <div className="d-flex align-items-start">
                                        <div className="notification-item-icon me-3">
                                            <i className={NotificationService.getNotificationIcon(notification)}></i>
                                        </div>
                                        <div className="flex-grow-1">
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <h6 className="notification-title mb-1">{notification.title}</h6>
                                                <div className="d-flex align-items-center gap-2">
                                                    {!notification.isRead && (
                                                        <span className="unread-indicator"></span>
                                                    )}
                                                    <small className="text-muted">
                                                        {NotificationService.formatNotificationDate(notification.createdAt)}
                                                    </small>
                                                </div>
                                            </div>
                                            <p className="notification-message mb-3">{notification.message}</p>
                                            <div className="notification-actions d-flex gap-2">
                                                {notification.link && (
                                                    <button
                                                        className="btn btn-sm"
                                                        style={{
                                                            background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                                                            border: 'none',
                                                            color: 'white'
                                                        }}
                                                        onClick={() => {
                                                            // Handle link navigation based on notification type
                                                            if (notification.link.includes('/pdf')) {
                                                                const appointmentId = NotificationService.extractAppointmentIdFromLink(notification.link);
                                                                if (appointmentId) {
                                                                    NotificationService.downloadPrescriptionPDF(appointmentId);
                                                                }
                                                            }
                                                        }}
                                                    >
                                                        <i className="fas fa-external-link-alt me-2"></i>
                                                        {notification.link.includes('/pdf') ? 'Download PDF' : 'View'}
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
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="no-notifications">
                        <div className="text-center py-5">
                            <div className="no-notifications-icon mb-3">
                                <i className="fas fa-bell-slash"></i>
                            </div>
                            <h5 className="text-muted mb-2">No Notifications Found</h5>
                            <p className="text-muted">
                                {filterType === 'unread'
                                    ? 'You have no unread notifications.'
                                    : filterType === 'today'
                                    ? 'No notifications received today.'
                                    : filterType === 'prescription'
                                    ? 'No prescription notifications found.'
                                    : 'You haven\'t received any notifications yet.'}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationCenter;
