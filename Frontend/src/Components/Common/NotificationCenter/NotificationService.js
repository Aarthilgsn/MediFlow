/**
 * MediFlow HMS - Universal Notification Service
 * 
 * Centralized service for notification API calls, real-time updates, and state management
 * Works across all dashboards (Admin, Doctor, Patient)
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import axios from 'axios';

const BASE_URL = 'https://localhost:7283';

const getAuthHeaders = () => {
    const token = sessionStorage.getItem('token');
    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
};

/**
 * Universal Notification Service Class
 * Handles all notification operations across all user roles
 */
class NotificationService {
    
    /**
     * Get all notifications for the current user
     * @param {boolean} unreadOnly - Whether to fetch only unread notifications
     * @returns {Promise<Array>} Array of notifications
     */
    static async getNotifications(unreadOnly = false) {
        try {
            const url = `${BASE_URL}/api/notification/mine?unreadOnly=${unreadOnly}`;
            const response = await axios.get(url, getAuthHeaders());
            return response.data || [];
        } catch (error) {
            console.error('Error fetching notifications:', error);
            throw error;
        }
    }

    /**
     * Mark a notification as read
     * @param {number} notificationId - Notification ID
     * @returns {Promise<void>}
     */
    static async markNotificationAsRead(notificationId) {
        try {
            await axios.put(
                `${BASE_URL}/api/notification/${notificationId}/read`,
                {},
                getAuthHeaders()
            );
        } catch (error) {
            console.error('Error marking notification as read:', error);
            throw error;
        }
    }

    /**
     * Download prescription PDF
     * @param {number} appointmentId - Appointment ID
     * @returns {Promise<void>} Downloads the PDF file
     */
    static async downloadPrescriptionPDF(appointmentId) {
        try {
            const response = await axios.get(
                `${BASE_URL}/api/Prescription/${appointmentId}/pdf`,
                {
                    ...getAuthHeaders(),
                    responseType: 'blob'
                }
            );

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            
            // Extract filename from response headers or create default
            const contentDisposition = response.headers['content-disposition'];
            let filename = `Prescription_${appointmentId}_${new Date().toISOString().slice(0, 10)}.pdf`;
            
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }
            
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            
        } catch (error) {
            console.error('Error downloading prescription PDF:', error);
            throw error;
        }
    }

    /**
     * Get notification statistics
     * @param {Array} notifications - Array of notifications
     * @returns {Object} Statistics object
     */
    static getNotificationStatistics(notifications) {
        if (!notifications || notifications.length === 0) {
            return {
                total: 0,
                unread: 0,
                today: 0,
                prescription: 0,
                recent: []
            };
        }

        const today = new Date().toDateString();
        
        return {
            total: notifications.length,
            unread: notifications.filter(n => !n.isRead).length,
            today: notifications.filter(n => {
                const notifDate = new Date(n.createdAt).toDateString();
                return today === notifDate;
            }).length,
            prescription: notifications.filter(n => this.isPrescriptionNotification(n)).length,
            recent: notifications
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 5)
        };
    }

    /**
     * Filter notifications by type
     * @param {Array} notifications - Array of notifications to filter
     * @param {string} filterType - Filter type (all, unread, today, prescription)
     * @returns {Array} Filtered notifications
     */
    static filterNotifications(notifications, filterType) {
        if (!notifications || notifications.length === 0) {
            return [];
        }

        switch (filterType) {
            case 'unread':
                return notifications.filter(n => !n.isRead);
            case 'today':
                const today = new Date().toDateString();
                return notifications.filter(n => {
                    const notifDate = new Date(n.createdAt).toDateString();
                    return today === notifDate;
                });
            case 'prescription':
                return notifications.filter(n => this.isPrescriptionNotification(n));
            default:
                return notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
    }

    /**
     * Search notifications by title or message
     * @param {Array} notifications - Array of notifications to search
     * @param {string} searchQuery - Search query
     * @returns {Array} Filtered notifications
     */
    static searchNotifications(notifications, searchQuery) {
        if (!searchQuery || !searchQuery.trim()) {
            return notifications;
        }

        const query = searchQuery.toLowerCase();
        return notifications.filter(notification => 
            notification.title?.toLowerCase().includes(query) ||
            notification.message?.toLowerCase().includes(query)
        );
    }

    /**
     * Check if notification is prescription-related
     * @param {Object} notification - Notification object
     * @returns {boolean} True if prescription-related
     */
    static isPrescriptionNotification(notification) {
        return notification.title?.toLowerCase().includes('prescription') ||
               notification.message?.toLowerCase().includes('prescription') ||
               notification.link?.includes('/pdf');
    }

    /**
     * Get appropriate icon for notification type
     * @param {Object} notification - Notification object
     * @returns {string} FontAwesome icon class
     */
    static getNotificationIcon(notification) {
        if (this.isPrescriptionNotification(notification)) {
            return 'fas fa-prescription-bottle';
        }
        
        if (notification.title?.toLowerCase().includes('appointment')) {
            return 'fas fa-calendar-check';
        }
        
        if (notification.title?.toLowerCase().includes('doctor')) {
            return 'fas fa-user-md';
        }
        
        if (notification.title?.toLowerCase().includes('patient')) {
            return 'fas fa-user-injured';
        }
        
        return 'fas fa-bell';
    }

    /**
     * Format notification date for display
     * @param {string} dateString - ISO date string
     * @returns {string} Formatted date string
     */
    static formatNotificationDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);

        if (diffInHours < 1) {
            const diffInMinutes = Math.floor((now - date) / (1000 * 60));
            return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
        } else if (diffInHours < 24) {
            const hours = Math.floor(diffInHours);
            return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
        } else if (diffInHours < 48) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString();
        }
    }

    /**
     * Extract appointment ID from notification link
     * @param {string} link - Notification link
     * @returns {number|null} Appointment ID or null
     */
    static extractAppointmentIdFromLink(link) {
        if (!link) return null;
        
        const match = link.match(/\/(\d+)\/pdf$/);
        return match ? parseInt(match[1]) : null;
    }

    /**
     * Get notification priority level
     * @param {Object} notification - Notification object
     * @returns {string} Priority level (high, medium, low)
     */
    static getNotificationPriority(notification) {
        if (this.isPrescriptionNotification(notification)) {
            return 'high';
        }
        
        if (notification.title?.toLowerCase().includes('appointment')) {
            return 'medium';
        }
        
        return 'low';
    }

    /**
     * Get notification color theme based on type
     * @param {Object} notification - Notification object
     * @returns {Object} Color theme object
     */
    static getNotificationTheme(notification) {
        if (this.isPrescriptionNotification(notification)) {
            return {
                background: 'linear-gradient(135deg, rgba(15, 130, 140, 0.1) 0%, rgba(120, 185, 181, 0.05) 100%)',
                border: '#0F828C',
                icon: '#0F828C'
            };
        }
        
        if (notification.title?.toLowerCase().includes('appointment')) {
            return {
                background: 'linear-gradient(135deg, rgba(23, 162, 184, 0.1) 0%, rgba(23, 162, 184, 0.05) 100%)',
                border: '#17a2b8',
                icon: '#17a2b8'
            };
        }
        
        return {
            background: 'linear-gradient(135deg, rgba(108, 117, 125, 0.1) 0%, rgba(108, 117, 125, 0.05) 100%)',
            border: '#6c757d',
            icon: '#6c757d'
        };
    }

    /**
     * Group notifications by date
     * @param {Array} notifications - Array of notifications
     * @returns {Object} Grouped notifications by date
     */
    static groupNotificationsByDate(notifications) {
        const grouped = {};
        
        notifications.forEach(notification => {
            const date = new Date(notification.createdAt).toDateString();
            if (!grouped[date]) {
                grouped[date] = [];
            }
            grouped[date].push(notification);
        });
        
        return grouped;
    }

    /**
     * Get unread count for badge display
     * @param {Array} notifications - Array of notifications
     * @returns {number} Unread count
     */
    static getUnreadCount(notifications) {
        return notifications ? notifications.filter(n => !n.isRead).length : 0;
    }
}

export default NotificationService;
