/**
 * MediFlow HMS - Prescription Inbox Service
 * 
 * Service for handling patient prescription inbox operations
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
 * Prescription Inbox Service Class
 * Handles all prescription inbox related API operations for patients
 */
class PrescriptionInboxService {
    
    /**
     * Get all notifications for the current user
     * @param {boolean} unreadOnly - Whether to fetch only unread notifications
     * @returns {Promise<Array>} Array of notifications
     */
    static async getNotifications(unreadOnly = false) {
        try {
            const url = `${BASE_URL}/api/notification/mine?unreadOnly=${unreadOnly}`;
            console.log('Making request to:', url);
            console.log('Auth headers:', getAuthHeaders());

            const response = await axios.get(url, getAuthHeaders());
            console.log('Notification API response:', response.data);
            return response.data || [];
        } catch (error) {
            console.error('Error fetching notifications:', error);
            console.error('Error response:', error.response);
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
                    responseType: 'blob' // Important for file downloads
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
     * Get prescription statistics for patient
     * @returns {Promise<Object>} Statistics object
     */
    static async getPrescriptionStatistics() {
        try {
            const notifications = await this.getNotifications();
            const prescriptionNotifications = notifications.filter(n => 
                n.title.toLowerCase().includes('prescription')
            );

            return {
                totalNotifications: notifications.length,
                unreadNotifications: notifications.filter(n => !n.isRead).length,
                prescriptionNotifications: prescriptionNotifications.length,
                recentNotifications: notifications.slice(0, 5)
            };
        } catch (error) {
            console.error('Error getting prescription statistics:', error);
            return {
                totalNotifications: 0,
                unreadNotifications: 0,
                prescriptionNotifications: 0,
                recentNotifications: []
            };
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
     * Filter notifications by type
     * @param {Array} notifications - Array of notifications to filter
     * @param {string} filterType - Filter type (all, unread, prescription, today)
     * @returns {Array} Filtered notifications
     */
    static filterNotifications(notifications, filterType) {
        switch (filterType) {
            case 'unread':
                return notifications.filter(n => !n.isRead);
            case 'prescription':
                return notifications.filter(n => 
                    n.title.toLowerCase().includes('prescription')
                );
            case 'today':
                const today = new Date().toDateString();
                return notifications.filter(n => {
                    const notifDate = new Date(n.createdAt).toDateString();
                    return today === notifDate;
                });
            default:
                return notifications;
        }
    }

    /**
     * Get notification by ID
     * @param {Array} notifications - Array of notifications
     * @param {number} notificationId - Notification ID
     * @returns {Object|null} Notification object or null
     */
    static getNotificationById(notifications, notificationId) {
        return notifications.find(n => n.notificationId === notificationId) || null;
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
     * Check if notification is prescription-related
     * @param {Object} notification - Notification object
     * @returns {boolean} True if prescription-related
     */
    static isPrescriptionNotification(notification) {
        return notification.title?.toLowerCase().includes('prescription') ||
               notification.message?.toLowerCase().includes('prescription') ||
               notification.link?.includes('/pdf');
    }
}

export default PrescriptionInboxService;
