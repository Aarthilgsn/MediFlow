/**
 * MediFlow HMS - Notification Badge Component
 * 
 * Reusable notification badge for navbar integration
 * Shows unread notification count with real-time updates
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React, { useState, useEffect } from 'react';
import NotificationService from './NotificationService';
import './NotificationBadge.css';

const NotificationBadge = ({ userRole, showDropdown = false, onNotificationClick }) => {
    const [unreadCount, setUnreadCount] = useState(0);
    const [recentNotifications, setRecentNotifications] = useState([]);
    const [showDropdownMenu, setShowDropdownMenu] = useState(false);
    const [loading, setLoading] = useState(false);

    // Real-time update interval (30 seconds)
    const REFRESH_INTERVAL = 30000;

    useEffect(() => {
        fetchNotificationCount();
        
        // Set up real-time updates
        const interval = setInterval(() => {
            fetchNotificationCount();
        }, REFRESH_INTERVAL);

        return () => clearInterval(interval);
    }, []);

    const fetchNotificationCount = async () => {
        try {
            setLoading(true);
            const notifications = await NotificationService.getNotifications();
            const count = NotificationService.getUnreadCount(notifications);
            const stats = NotificationService.getNotificationStatistics(notifications);
            
            setUnreadCount(count);
            setRecentNotifications(stats.recent);
        } catch (error) {
            console.error('Error fetching notification count:', error);
            // Silently fail for badge - don't show errors in navbar
        } finally {
            setLoading(false);
        }
    };

    const handleBadgeClick = (e) => {
        e.preventDefault();
        
        if (showDropdown) {
            setShowDropdownMenu(!showDropdownMenu);
        } else if (onNotificationClick) {
            onNotificationClick();
        }
    };

    const handleMarkAsRead = async (notificationId, e) => {
        e.stopPropagation();
        
        try {
            await NotificationService.markNotificationAsRead(notificationId);
            
            // Update local state
            setRecentNotifications(prev => 
                prev.map(notif => 
                    notif.notificationId === notificationId 
                        ? { ...notif, isRead: true }
                        : notif
                )
            );
            
            // Update unread count
            setUnreadCount(prev => Math.max(0, prev - 1));
            
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const handleNotificationAction = async (notification, e) => {
        e.stopPropagation();
        
        if (notification.link && notification.link.includes('/pdf')) {
            const appointmentId = NotificationService.extractAppointmentIdFromLink(notification.link);
            if (appointmentId) {
                try {
                    await NotificationService.downloadPrescriptionPDF(appointmentId);
                    
                    // Mark as read after successful download
                    if (!notification.isRead) {
                        await handleMarkAsRead(notification.notificationId, e);
                    }
                } catch (error) {
                    console.error('Error downloading PDF:', error);
                }
            }
        }
        
        // Close dropdown after action
        setShowDropdownMenu(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showDropdownMenu && !event.target.closest('.notification-badge-container')) {
                setShowDropdownMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showDropdownMenu]);

    return (
        <div className="notification-badge-container position-relative">
            <button
                className="notification-badge-btn"
                onClick={handleBadgeClick}
                title={`${unreadCount} unread notifications`}
            >
                <i className="fas fa-bell"></i>
                {unreadCount > 0 && (
                    <span className="notification-count-badge">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
                {loading && (
                    <span className="notification-loading-indicator">
                        <i className="fas fa-sync-alt fa-spin"></i>
                    </span>
                )}
            </button>

            {/* Dropdown Menu */}
            {showDropdown && showDropdownMenu && (
                <div className="notification-dropdown">
                    <div className="notification-dropdown-header">
                        <h6 className="mb-0 fw-bold">
                            <i className="fas fa-bell me-2"></i>
                            Notifications
                        </h6>
                        <span className="badge bg-primary">{unreadCount}</span>
                    </div>
                    
                    <div className="notification-dropdown-body">
                        {recentNotifications.length > 0 ? (
                            <>
                                {recentNotifications.slice(0, 5).map(notification => (
                                    <div 
                                        key={notification.notificationId} 
                                        className={`notification-dropdown-item ${!notification.isRead ? 'unread' : ''}`}
                                    >
                                        <div className="d-flex align-items-start">
                                            <div className="notification-dropdown-icon me-2">
                                                <i className={NotificationService.getNotificationIcon(notification)}></i>
                                            </div>
                                            <div className="flex-grow-1">
                                                <h6 className="notification-dropdown-title">
                                                    {notification.title}
                                                </h6>
                                                <p className="notification-dropdown-message">
                                                    {notification.message.length > 60 
                                                        ? `${notification.message.substring(0, 60)}...`
                                                        : notification.message
                                                    }
                                                </p>
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <small className="text-muted">
                                                        {NotificationService.formatNotificationDate(notification.createdAt)}
                                                    </small>
                                                    <div className="notification-dropdown-actions">
                                                        {notification.link && (
                                                            <button
                                                                className="btn btn-sm btn-outline-primary"
                                                                onClick={(e) => handleNotificationAction(notification, e)}
                                                                title={notification.link.includes('/pdf') ? 'Download PDF' : 'View'}
                                                            >
                                                                <i className={`fas ${notification.link.includes('/pdf') ? 'fa-download' : 'fa-external-link-alt'}`}></i>
                                                            </button>
                                                        )}
                                                        {!notification.isRead && (
                                                            <button
                                                                className="btn btn-sm btn-outline-secondary ms-1"
                                                                onClick={(e) => handleMarkAsRead(notification.notificationId, e)}
                                                                title="Mark as read"
                                                            >
                                                                <i className="fas fa-check"></i>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                
                                <div className="notification-dropdown-footer">
                                    <button
                                        className="btn btn-sm btn-primary w-100"
                                        onClick={() => {
                                            setShowDropdownMenu(false);
                                            if (onNotificationClick) {
                                                onNotificationClick();
                                            }
                                        }}
                                    >
                                        <i className="fas fa-eye me-2"></i>
                                        View All Notifications
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="notification-dropdown-empty">
                                <div className="text-center py-3">
                                    <i className="fas fa-bell-slash text-muted mb-2" style={{ fontSize: '2rem' }}></i>
                                    <p className="text-muted mb-0">No notifications</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBadge;
