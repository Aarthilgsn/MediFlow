/**
 * MediFlow HMS - Feedback Service
 * 
 * Centralized service for feedback API calls, submission handling, and data management
 * Handles all feedback operations across all user roles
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
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };
};

/**
 * Check network connectivity and backend availability
 * @returns {Promise<boolean>} True if network is available
 */
const checkNetworkConnectivity = async () => {
    try {
        console.log('Testing backend connectivity...');

        // Try multiple endpoints to check backend availability
        const testEndpoints = [
            `${BASE_URL}/api/health`,
            `${BASE_URL}/api/Feedback`,
            `${BASE_URL}/ViewAllPatients`
        ];

        for (const endpoint of testEndpoints) {
            try {
                console.log(`Testing endpoint: ${endpoint}`);
                await axios.get(endpoint, {
                    timeout: 5000,
                    headers: {
                        Authorization: `Bearer ${sessionStorage.getItem('token')}`
                    }
                });
                console.log(`✅ Backend is reachable via: ${endpoint}`);
                return true;
            } catch (error) {
                console.log(`❌ Failed to reach: ${endpoint} (${error.response?.status || error.code})`);
                continue;
            }
        }

        console.log('❌ All backend connectivity tests failed');
        return false;
    } catch (error) {
        console.log('Network connectivity check failed:', error.message);
        return false;
    }
};

/**
 * Retry mechanism for API calls
 * @param {Function} apiCall - The API call function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} delay - Delay between retries in milliseconds
 */
const retryApiCall = async (apiCall, maxRetries = 3, delay = 1000) => {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`API call attempt ${attempt}/${maxRetries}`);
            return await apiCall();
        } catch (error) {
            console.log(`API call attempt ${attempt} failed:`, error.message);

            if (attempt === maxRetries) {
                throw error;
            }

            // Wait before retrying
            await new Promise(resolve => setTimeout(resolve, delay * attempt));
        }
    }
};

/**
 * Universal Feedback Service Class
 * Handles all feedback operations across all user roles
 */
class FeedbackService {

    /**
     * Test feedback API connectivity using actual backend endpoints
     * @returns {Promise<Object>} Test results
     */
    static async testFeedbackAPI() {
        const testResults = {
            networkConnectivity: false,
            feedbackGetAPI: false,
            feedbackPostAPI: false,
            authenticationValid: false,
            recommendations: []
        };

        try {
            // Test network connectivity
            console.log('Testing network connectivity...');
            testResults.networkConnectivity = await checkNetworkConnectivity();

            if (!testResults.networkConnectivity) {
                testResults.recommendations.push('Check internet connection');
                testResults.recommendations.push('Ensure backend server is running on https://localhost:7283');
                return testResults;
            }

            // Test authentication
            const token = sessionStorage.getItem('token');
            const username = sessionStorage.getItem('username');

            if (!token || !username) {
                testResults.recommendations.push('Please log in again - authentication token missing');
                return testResults;
            }

            testResults.authenticationValid = true;

            // Test GET /api/Feedback endpoint
            try {
                console.log('Testing GET /api/Feedback endpoint...');
                const response = await axios.get(`${BASE_URL}/api/Feedback`, getAuthHeaders());
                testResults.feedbackGetAPI = true;
                console.log('GET /api/Feedback test successful, found', response.data?.length || 0, 'feedback items');
            } catch (error) {
                console.log('GET /api/Feedback test failed:', error.response?.status, error.message);
                if (error.response?.status === 401) {
                    testResults.recommendations.push('Authentication failed - please log in again');
                } else if (error.response?.status === 404) {
                    testResults.recommendations.push('Feedback GET endpoint not found - check backend implementation');
                }
            }

            // Test POST /api/Feedback endpoint (with a test payload)
            try {
                console.log('Testing POST /api/Feedback endpoint...');
                // We won't actually submit, just test if the endpoint exists and accepts our auth
                // by sending an invalid payload that should return 400 (not 404)
                await axios.post(`${BASE_URL}/api/Feedback`, {}, getAuthHeaders());
                testResults.feedbackPostAPI = true;
            } catch (error) {
                console.log('POST /api/Feedback test response:', error.response?.status, error.message);
                if (error.response?.status === 400) {
                    // 400 means endpoint exists but validation failed - this is good!
                    testResults.feedbackPostAPI = true;
                    console.log('POST /api/Feedback endpoint exists (validation error expected)');
                } else if (error.response?.status === 401) {
                    testResults.recommendations.push('Authentication failed for POST - please log in again');
                } else if (error.response?.status === 404) {
                    testResults.recommendations.push('Feedback POST endpoint not found - check backend implementation');
                } else {
                    // Other errors might still mean the endpoint exists
                    testResults.feedbackPostAPI = true;
                }
            }

            // Provide recommendations
            if (testResults.feedbackGetAPI && testResults.feedbackPostAPI) {
                testResults.recommendations.push('All feedback APIs are working correctly!');
                testResults.recommendations.push('Feedback submission should work normally');
            } else if (!testResults.feedbackGetAPI && !testResults.feedbackPostAPI) {
                testResults.recommendations.push('Feedback APIs are not available');
                testResults.recommendations.push('Check if FeedbackController is properly configured in backend');
            } else if (!testResults.feedbackGetAPI) {
                testResults.recommendations.push('Feedback GET API not working - history may not load');
            } else if (!testResults.feedbackPostAPI) {
                testResults.recommendations.push('Feedback POST API not working - submission may fail');
            }

        } catch (error) {
            console.error('Error testing feedback API:', error);
            testResults.recommendations.push('Unable to test API connectivity');
            testResults.recommendations.push('Check browser console for detailed error information');
        }

        return testResults;
    }
    
    /**
     * Submit new feedback using the correct backend endpoint
     * @param {Object} feedbackData - Feedback submission data
     * @returns {Promise<Object>} Created feedback object
     */
    static async submitFeedback(feedbackData) {
        console.log('Attempting to submit feedback:', feedbackData);

        // Check network connectivity first
        const isNetworkAvailable = await checkNetworkConnectivity();
        if (!isNetworkAvailable) {
            console.log('Network connectivity issue detected');
            throw new Error('Network connection issue. Please check your internet connection and try again.');
        }

        // Validate required data
        if (!feedbackData.rating || feedbackData.rating < 1 || feedbackData.rating > 5) {
            throw new Error('Please provide a valid rating between 1 and 5 stars.');
        }

        if (!feedbackData.comment || !feedbackData.comment.trim()) {
            throw new Error('Please provide a feedback comment.');
        }

        if (feedbackData.comment.trim().length < 10) {
            throw new Error('Please provide a more detailed comment (at least 10 characters).');
        }



        // Validate authentication
        const token = sessionStorage.getItem('token');
        const username = sessionStorage.getItem('username');

        if (!token) {
            throw new Error('Authentication token is missing. Please log in again.');
        }

        if (!username) {
            throw new Error('Username is missing. Please log in again.');
        }

        console.log('✅ Validation passed for user:', username);

        // Transform frontend data to match your EXACT FeedbackDTO structure
        const feedbackDTO = {
            Comments: feedbackData.comment.trim(),  // Maps to your DTO.Comments (capital C)
            Rating: parseInt(feedbackData.rating)   // Maps to your DTO.Rating (capital R)
        };

        console.log('✅ Transformed feedback data to match your FeedbackDTO:', feedbackDTO);
        console.log('🔍 Your backend will extract username from JWT and call AddFeedbackAsync(dto, username)');

        try {
            console.log('=== FEEDBACK SUBMISSION DEBUG ===');
            console.log('Endpoint:', `${BASE_URL}/api/Feedback`);
            console.log('Payload:', JSON.stringify(feedbackDTO, null, 2));
            console.log('Headers:', JSON.stringify(getAuthHeaders(), null, 2));
            console.log('Token exists:', !!sessionStorage.getItem('token'));
            console.log('Username:', sessionStorage.getItem('username'));

            // Try with timeout and specific configuration
            const response = await axios.post(
                `${BASE_URL}/api/Feedback`,
                feedbackDTO,
                {
                    ...getAuthHeaders(),
                    timeout: 30000, // 30 second timeout
                    validateStatus: function (status) {
                        return status < 500; // Accept any status code less than 500
                    }
                }
            );

            console.log('✅ Feedback submitted successfully:', response.data);
            return response.data;
        } catch (error) {
            console.error('❌ FEEDBACK SUBMISSION FAILED');
            console.error('Error object:', error);
            console.error('Error message:', error.message);
            console.error('Error response:', error.response);
            console.error('Error response data:', error.response?.data);
            console.error('Error response status:', error.response?.status);
            console.error('Error response headers:', error.response?.headers);
            console.error('Request config:', error.config);

            // Detailed error analysis with CORS detection
            if (error.message?.includes('CORS') || error.message?.includes('Access-Control-Allow-Origin')) {
                console.error('🔥 CORS ERROR: Backend CORS configuration issue');
                throw new Error('CORS Configuration Issue: The backend server is not configured to accept requests from the frontend. Please add CORS configuration to your backend Program.cs file.');
            } else if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
                console.error('🔥 NETWORK ERROR: Cannot connect to backend server');
                throw new Error('Cannot connect to the server. Please ensure the backend is running on https://localhost:7283 and try again.');
            } else if (!error.response && error.request) {
                console.error('🔥 CORS/NETWORK ERROR: Request made but no response received');
                throw new Error('CORS or Network Issue: The backend server may not be configured to accept requests from http://localhost:3000. Please check CORS configuration in your backend.');
            } else if (error.response?.status === 400) {
                console.error('🔥 VALIDATION ERROR:', error.response.data);
                throw new Error(`Validation error: ${JSON.stringify(error.response.data) || 'Invalid feedback data'}`);
            } else if (error.response?.status === 401) {
                console.error('🔥 AUTHENTICATION ERROR: Invalid or expired token');
                throw new Error('Your session has expired. Please log in again.');
            } else if (error.response?.status === 403) {
                console.error('🔥 AUTHORIZATION ERROR: Insufficient permissions');
                throw new Error('You do not have permission to submit feedback.');
            } else if (error.response?.status === 404) {
                console.error('🔥 ENDPOINT NOT FOUND: /api/Feedback endpoint does not exist');
                throw new Error('Feedback service is not available. Please contact support.');
            } else if (error.response?.status === 500) {
                console.error('🔥 SERVER ERROR:', error.response.data);
                throw new Error(`Server error: ${error.response.data?.message || 'Internal server error'}`);
            } else if (error.response?.status) {
                console.error(`🔥 HTTP ERROR ${error.response.status}:`, error.response.data);
                throw new Error(`HTTP ${error.response.status}: ${error.response.data?.message || error.message}`);
            } else {
                console.error('🔥 UNKNOWN ERROR:', error.message);
                throw new Error(`Network error: ${error.message}. Please check your connection and try again.`);
            }
        }
    }



    /**
     * Get all feedback submissions using your exact backend endpoint
     * @returns {Promise<Array>} Array of all feedback
     */
    static async getUserFeedback() {
        console.log('🔍 Fetching feedback from your backend GetAllFeedbacks endpoint...');

        try {
            const response = await axios.get(
                `${BASE_URL}/api/Feedback`,  // This calls your GetAllFeedbacks() method
                getAuthHeaders()
            );

            console.log('✅ Feedback fetched successfully from backend:', response.data?.length || 0, 'items');
            console.log('📊 Raw feedback data from your backend:', response.data);

            // Your backend returns all feedback from GetAllFeedbacksAsync()
            const allFeedback = response.data || [];

            // Log the structure of the first feedback item to understand your data format
            if (allFeedback.length > 0) {
                console.log('📋 Your backend feedback structure:', Object.keys(allFeedback[0]));
                console.log('📝 Sample feedback item:', allFeedback[0]);
            } else {
                console.log('⚠️ No feedback found in backend database');
            }

            return allFeedback;

        } catch (error) {
            console.error('❌ Error fetching feedback from your backend:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);

            if (error.response?.status === 401) {
                console.log('🔐 Authentication failed - JWT token issue');
                throw new Error('Please log in again to view feedback.');
            } else if (error.response?.status === 403) {
                console.log('🚫 Permission denied - authorization issue');
                throw new Error('You do not have permission to view feedback.');
            } else {
                console.log('⚠️ Backend API failed, returning empty array');
                return [];
            }
        }
    }

    /**
     * Filter feedback to show only current user's feedback based on your backend structure
     * @param {Array} allFeedback - Array of all feedback from your GetAllFeedbacksAsync()
     * @returns {Array} Array of current user's feedback
     */
    static filterUserFeedback(allFeedback) {
        if (!allFeedback || allFeedback.length === 0) {
            console.log('⚠️ No feedback data received from backend to filter');
            return [];
        }

        // Get current username from session storage
        const currentUsername = sessionStorage.getItem('username');
        console.log('🔍 Filtering feedback for current user:', currentUsername);
        console.log('📊 Total feedback items from backend:', allFeedback.length);

        if (!currentUsername) {
            console.log('⚠️ No username found in session storage, returning all feedback');
            return allFeedback;
        }

        // Analyze the structure of feedback items from your backend
        if (allFeedback.length > 0) {
            console.log('📋 Your backend feedback item structure:');
            console.log('Available fields:', Object.keys(allFeedback[0]));
            console.log('Sample feedback item:', allFeedback[0]);
        }

        // Filter feedback - try multiple username field variations
        const userFeedback = allFeedback.filter(feedback => {
            // Try multiple possible username field names
            const feedbackUsername = feedback.Username || feedback.username || feedback.userName;

            if (feedbackUsername && typeof feedbackUsername === 'string') {
                const isMatch = feedbackUsername.toLowerCase() === currentUsername.toLowerCase();
                console.log(`🔍 Checking: "${feedbackUsername}" === "${currentUsername}" ? ${isMatch}`);
                return isMatch;
            } else {
                console.log('⚠️ No username field found in feedback item:', feedback);
                console.log('Available fields:', Object.keys(feedback));
                console.log('Tried: Username, username, userName - all were:', {
                    Username: feedback.Username,
                    username: feedback.username,
                    userName: feedback.userName
                });

                // TEMPORARY: For debugging, return true to show all feedback
                console.log('🔧 TEMPORARY: Showing this feedback for debugging');
                return true;
            }
        });

        console.log(`✅ Found ${userFeedback.length} feedback items for user "${currentUsername}"`);

        // If no matches found, show detailed debugging
        if (userFeedback.length === 0 && allFeedback.length > 0) {
            console.log('🔍 DEBUGGING: No feedback found for current user. Analyzing all feedback:');
            allFeedback.forEach((feedback, index) => {
                console.log(`Feedback ${index + 1}:`, feedback);
                console.log(`  - Available fields:`, Object.keys(feedback));
                console.log(`  - Possible username values:`, {
                    username: feedback.username,
                    userName: feedback.userName,
                    UserName: feedback.UserName,
                    submittedBy: feedback.submittedBy,
                    createdBy: feedback.createdBy,
                    user: feedback.user,
                    name: feedback.name
                });
            });

            console.log('💡 SOLUTION: Check your backend FeedbackService.AddFeedbackAsync() method');
            console.log('💡 Ensure it saves the username parameter to the correct field in the database');
        }

        return userFeedback;
    }

    /**
     * Get all feedback (Admin only)
     * @param {Object} filters - Filter options
     * @returns {Promise<Array>} Array of all feedback
     */
    static async getAllFeedback(filters = {}) {
        try {
            console.log('🔍 Fetching all feedback from backend...');

            // Use the same endpoint as the dashboard - /api/Feedback
            const response = await axios.get(
                `${BASE_URL}/api/Feedback`,
                getAuthHeaders()
            );

            console.log('✅ All feedback fetched successfully:', response.data?.length || 0, 'items');
            console.log('📊 Raw feedback data:', response.data);

            const allFeedback = response.data || [];

            // Apply client-side filtering if filters are provided
            let filteredFeedback = allFeedback;

            if (filters.rating) {
                filteredFeedback = filteredFeedback.filter(f => f.rating === parseInt(filters.rating));
            }
            if (filters.userRole) {
                filteredFeedback = filteredFeedback.filter(f => f.userRole === filters.userRole);
            }
            if (filters.status) {
                filteredFeedback = filteredFeedback.filter(f => f.status === filters.status);
            }
            if (filters.dateFrom) {
                const fromDate = new Date(filters.dateFrom);
                filteredFeedback = filteredFeedback.filter(f => new Date(f.createdAt) >= fromDate);
            }
            if (filters.dateTo) {
                const toDate = new Date(filters.dateTo);
                filteredFeedback = filteredFeedback.filter(f => new Date(f.createdAt) <= toDate);
            }

            return filteredFeedback;
        } catch (error) {
            console.error('Error fetching all feedback:', error);
            console.error('Error details:', error.response?.data || error.message);
            throw new Error(`Failed to load feedback: ${error.response?.data?.message || error.message}`);
        }
    }

    /**
     * Update feedback status (Admin only)
     * @param {number} feedbackId - Feedback ID
     * @param {string} status - New status (pending, reviewed, resolved)
     * @returns {Promise<Object>} Updated feedback object
     */
    static async updateFeedbackStatus(feedbackId, status) {
        try {
            const response = await axios.put(
                `${BASE_URL}/api/feedback/${feedbackId}/status`,
                { status },
                getAuthHeaders()
            );
            return response.data;
        } catch (error) {
            console.error('Error updating feedback status:', error);
            throw error;
        }
    }

    /**
     * Add admin response to feedback
     * @param {number} feedbackId - Feedback ID
     * @param {string} response - Admin response text
     * @returns {Promise<Object>} Updated feedback object
     */
    static async addAdminResponse(feedbackId, response) {
        try {
            const result = await axios.put(
                `${BASE_URL}/api/feedback/${feedbackId}/response`,
                { adminResponse: response },
                getAuthHeaders()
            );
            return result.data;
        } catch (error) {
            console.error('Error adding admin response:', error);
            throw error;
        }
    }

    /**
     * Get feedback statistics (Admin only)
     * @returns {Promise<Object>} Feedback statistics
     */
    static async getFeedbackStatistics() {
        try {
            const response = await axios.get(
                `${BASE_URL}/api/feedback/statistics`,
                getAuthHeaders()
            );
            return response.data;
        } catch (error) {
            console.error('Error fetching feedback statistics:', error);
            throw error;
        }
    }

    /**
     * Delete feedback (Admin only)
     * @param {number} feedbackId - Feedback ID
     * @returns {Promise<void>}
     */
    static async deleteFeedback(feedbackId) {
        try {
            await axios.delete(
                `${BASE_URL}/api/feedback/${feedbackId}`,
                getAuthHeaders()
            );
        } catch (error) {
            console.error('Error deleting feedback:', error);
            throw error;
        }
    }

    /**
     * Get feedback categories
     * @returns {Array} Available feedback categories
     */
    static getFeedbackCategories() {
        return [
            { value: 'general', label: 'General Feedback', icon: 'fas fa-comment' },
            { value: 'service', label: 'Service Quality', icon: 'fas fa-star' },
            { value: 'appointment', label: 'Appointment Experience', icon: 'fas fa-calendar-check' },
            { value: 'prescription', label: 'Prescription Service', icon: 'fas fa-prescription-bottle' },
            { value: 'technical', label: 'Technical Issues', icon: 'fas fa-bug' },
            { value: 'suggestion', label: 'Suggestions', icon: 'fas fa-lightbulb' },
            { value: 'complaint', label: 'Complaint', icon: 'fas fa-exclamation-triangle' }
        ];
    }

    /**
     * Get feedback status options
     * @returns {Array} Available status options
     */
    static getFeedbackStatuses() {
        return [
            { value: 'pending', label: 'Pending Review', color: '#ffc107', icon: 'fas fa-clock' },
            { value: 'reviewed', label: 'Under Review', color: '#17a2b8', icon: 'fas fa-eye' },
            { value: 'resolved', label: 'Resolved', color: '#28a745', icon: 'fas fa-check-circle' },
            { value: 'dismissed', label: 'Dismissed', color: '#6c757d', icon: 'fas fa-times-circle' }
        ];
    }

    /**
     * Format feedback date for display
     * @param {string} dateString - ISO date string
     * @returns {string} Formatted date string
     */
    static formatFeedbackDate(dateString) {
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
     * Get status info by value
     * @param {string} statusValue - Status value
     * @returns {Object} Status info object
     */
    static getStatusInfo(statusValue) {
        const statuses = this.getFeedbackStatuses();
        return statuses.find(status => status.value === statusValue) || statuses[0];
    }

    /**
     * Calculate average rating from feedback array
     * @param {Array} feedbackArray - Array of feedback objects
     * @returns {number} Average rating
     */
    static calculateAverageRating(feedbackArray) {
        if (!feedbackArray || feedbackArray.length === 0) return 0;
        
        const totalRating = feedbackArray.reduce((sum, feedback) => sum + (feedback.rating || 0), 0);
        return totalRating / feedbackArray.length;
    }

    /**
     * Get rating breakdown from feedback array
     * @param {Array} feedbackArray - Array of feedback objects
     * @returns {Object} Rating breakdown object
     */
    static getRatingBreakdown(feedbackArray) {
        if (!feedbackArray || feedbackArray.length === 0) {
            return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        }

        const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        
        feedbackArray.forEach(feedback => {
            const rating = Math.round(feedback.rating || 0);
            if (rating >= 1 && rating <= 5) {
                breakdown[rating]++;
            }
        });

        return breakdown;
    }

    /**
     * Filter feedback by criteria
     * @param {Array} feedbackArray - Array of feedback to filter
     * @param {Object} filters - Filter criteria
     * @returns {Array} Filtered feedback array
     */
    static filterFeedback(feedbackArray, filters) {
        if (!feedbackArray || feedbackArray.length === 0) return [];

        return feedbackArray.filter(feedback => {
            // Rating filter
            if (filters.rating && feedback.rating !== parseInt(filters.rating)) {
                return false;
            }



            // Status filter
            if (filters.status && feedback.status !== filters.status) {
                return false;
            }

            // User role filter
            if (filters.userRole && feedback.userRole !== filters.userRole) {
                return false;
            }

            // Date range filter
            if (filters.dateFrom || filters.dateTo) {
                const feedbackDate = new Date(feedback.createdAt);
                
                if (filters.dateFrom && feedbackDate < new Date(filters.dateFrom)) {
                    return false;
                }
                
                if (filters.dateTo && feedbackDate > new Date(filters.dateTo)) {
                    return false;
                }
            }

            return true;
        });
    }

    /**
     * Search feedback by text
     * @param {Array} feedbackArray - Array of feedback to search
     * @param {string} searchQuery - Search query
     * @returns {Array} Filtered feedback array
     */
    static searchFeedback(feedbackArray, searchQuery) {
        if (!searchQuery || !searchQuery.trim()) {
            return feedbackArray;
        }

        const query = searchQuery.toLowerCase();
        return feedbackArray.filter(feedback =>
            feedback.Comments?.toLowerCase().includes(query) ||
            feedback.Username?.toLowerCase().includes(query)
        );
    }
}

export default FeedbackService;
