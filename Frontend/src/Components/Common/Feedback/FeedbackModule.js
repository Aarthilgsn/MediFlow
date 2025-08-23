/**
 * MediFlow HMS - Universal Feedback Module
 * 
 * Reusable feedback module component for all user roles
 * Supports feedback submission with star ratings and comments
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import StarRating from './StarRating';
import FeedbackService from './FeedbackService';
import './FeedbackModule.css';

const FeedbackModule = ({ userRole, showUserFeedback = true }) => {
    const { patientId, doctorId } = useParams();
    const [activeTab, setActiveTab] = useState('submit');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [userFeedback, setUserFeedback] = useState([]);


    // Feedback form state (matching your backend FeedbackDTO: Comments, Rating)
    const [feedbackForm, setFeedbackForm] = useState({
        rating: 0,
        comment: '',
        anonymous: false
    });

    useEffect(() => {
        if (showUserFeedback) {
            fetchUserFeedback();
        }
    }, [showUserFeedback]);



    const fetchUserFeedback = async () => {
        try {
            setLoading(true);
            console.log('=== FETCHING USER FEEDBACK HISTORY ===');
            console.log('Current username:', sessionStorage.getItem('username'));
            console.log('Current token exists:', !!sessionStorage.getItem('token'));

            // Get all feedback from backend
            const allFeedback = await FeedbackService.getUserFeedback();
            console.log('All feedback fetched from backend:', allFeedback?.length || 0, 'items');

            if (allFeedback && allFeedback.length > 0) {
                console.log('Sample feedback item from backend:', allFeedback[0]);
                console.log('🔍 DETAILED BACKEND DATA ANALYSIS:');
                console.log('- Total feedback items:', allFeedback.length);
                console.log('- Sample item fields:', Object.keys(allFeedback[0]));
                console.log('- Sample item values:', Object.values(allFeedback[0]));

                // Check each feedback item - LOG EVERYTHING to see actual field names
                allFeedback.forEach((item, index) => {
                    console.log(`🔍 COMPLETE FEEDBACK ITEM ${index + 1}:`, item);
                    console.log(`🔍 ALL AVAILABLE FIELDS:`, Object.keys(item));
                    console.log(`🔍 FIELD VALUES:`, Object.values(item));

                    // Check both possible field name variations
                    console.log(`🔍 FIELD NAME VARIATIONS:`, {
                        // Possible ID fields
                        id: item.id,
                        feedbackId: item.feedbackId,
                        FeedbackId: item.FeedbackId,

                        // Possible comment fields
                        comment: item.comment,
                        comments: item.comments,
                        Comments: item.Comments,

                        // Possible rating fields
                        rating: item.rating,
                        Rating: item.Rating,

                        // Possible username fields
                        username: item.username,
                        userName: item.userName,
                        Username: item.Username,

                        // Possible date fields
                        createdAt: item.createdAt,
                        CreatedAt: item.CreatedAt,
                        created_at: item.created_at
                    });
                });
            }

            // Filter to show only current user's feedback
            const userFeedback = FeedbackService.filterUserFeedback(allFeedback);
            console.log('User feedback after filtering:', userFeedback?.length || 0, 'items');

            if (userFeedback && userFeedback.length > 0) {
                console.log('✅ Found user feedback items:', userFeedback);
                setUserFeedback(userFeedback);
            } else {
                console.log('⚠️ No feedback found for current user');

                // TEMPORARY: Show all feedback for debugging if no user-specific feedback found
                if (allFeedback && allFeedback.length > 0) {
                    console.log('🔧 TEMPORARY: Showing all feedback for debugging purposes');
                    setUserFeedback(allFeedback);
                } else {
                    setUserFeedback([]);
                }
            }
            console.log('=== FEEDBACK FETCH COMPLETE ===');
        } catch (error) {
            console.error('Error fetching user feedback:', error);

            // Show error message for authentication issues
            if (error.message.includes('log in again')) {
                setError('Please log in again to view your feedback history.');
            } else {
                // Graceful degradation for other errors
                console.log('Feedback history unavailable, showing empty state');
                setUserFeedback([]);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleFormChange = (field, value) => {
        setFeedbackForm(prev => ({
            ...prev,
            [field]: value
        }));
        clearMessages();
    };

    const handleRatingChange = (rating) => {
        handleFormChange('rating', rating);
    };

    const clearMessages = () => {
        setError('');
        setSuccessMessage('');
    };



    const validateForm = () => {
        if (feedbackForm.rating === 0) {
            setError('Please provide a rating');
            return false;
        }

        if (!feedbackForm.comment.trim()) {
            setError('Please provide your feedback comment');
            return false;
        }

        if (feedbackForm.comment.trim().length < 10) {
            setError('Please provide a more detailed comment (at least 10 characters)');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        clearMessages();

        if (!validateForm()) {
            return;
        }

        try {
            setLoading(true);

            // Prepare data for your exact FeedbackDTO structure
            const feedbackData = {
                rating: feedbackForm.rating,
                comment: feedbackForm.comment.trim(),
                anonymous: feedbackForm.anonymous
            };

            const result = await FeedbackService.submitFeedback(feedbackData);
            console.log('✅ Feedback submitted successfully to your backend:', result);

            setSuccessMessage('Thank you for your feedback! We appreciate your input.');

            // Reset form
            setFeedbackForm({
                rating: 0,
                comment: '',
                anonymous: false
            });

            // Always refresh feedback list after successful submission
            console.log('Refreshing feedback list after successful submission...');
            await fetchUserFeedback();

            // Switch to feedback history tab to show the new feedback
            setActiveTab('history');

        } catch (error) {
            console.error('❌ FEEDBACK SUBMISSION ERROR:', error);

            // Log detailed error information for debugging
            console.error('Error details:', {
                message: error.message,
                code: error.code,
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                headers: error.response?.headers,
                config: error.config
            });

            // Provide user-friendly error messages with specific guidance
            let errorMessage = '';

            if (error.message.includes('CORS Configuration Issue') || error.message.includes('CORS or Network Issue')) {
                errorMessage = '🔧 CORS Configuration Issue: The backend server needs CORS configuration to accept requests from the frontend. Please add CORS policy to your backend Program.cs file to allow requests from http://localhost:3000';
            } else if (error.message.includes('Cannot connect to the server')) {
                errorMessage = '🔥 Backend Connection Failed: The MediFlow backend server is not running or not accessible. Please ensure the backend is running on https://localhost:7283 and try again.';
            } else if (error.message.includes('Authentication token is missing')) {
                errorMessage = '🔑 Authentication Required: Please log in again to submit feedback.';
            } else if (error.message.includes('session has expired')) {
                errorMessage = '⏰ Session Expired: Your login session has expired. Please log in again.';
            } else if (error.message.includes('Validation error')) {
                errorMessage = `📝 Validation Error: ${error.message}`;
            } else if (error.response?.status === 404) {
                errorMessage = '🔍 API Not Found: The feedback API endpoint is not available. Please contact support.';
            } else if (error.response?.status === 401) {
                errorMessage = '🔐 Authentication Failed: Please log out and log in again.';
            } else if (error.response?.status === 403) {
                errorMessage = '🚫 Permission Denied: You do not have permission to submit feedback.';
            } else if (error.response?.status === 500) {
                errorMessage = '🔥 Server Error: Internal server error occurred. Please try again later.';
            } else if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
                errorMessage = '🌐 Network Error: Cannot connect to the backend server. Please check if the backend is running and try again.';
            } else if (error.message?.includes('timeout')) {
                errorMessage = '⏱️ Request Timeout: The request took too long. Please try again.';
            } else {
                errorMessage = `❌ Submission Failed: ${error.message || 'Unknown error occurred'}. Please try again later.`;
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const getRoleTheme = () => {
        switch (userRole) {
            case 'Admin':
                return {
                    primary: '#6f42c1',
                    secondary: '#8e44ad',
                    icon: 'fas fa-user-shield',
                    title: 'Admin Feedback'
                };
            case 'Doctor':
                return {
                    primary: '#0F828C',
                    secondary: '#78B9B5',
                    icon: 'fas fa-user-md',
                    title: 'Doctor Feedback'
                };
            case 'Patient':
                return {
                    primary: '#17a2b8',
                    secondary: '#20c997',
                    icon: 'fas fa-user-injured',
                    title: 'Patient Feedback'
                };
            default:
                return {
                    primary: '#0F828C',
                    secondary: '#78B9B5',
                    icon: 'fas fa-comment',
                    title: 'Feedback'
                };
        }
    };

    const theme = getRoleTheme();

    return (
        <div className="feedback-module">
            {/* Header */}
            <div className="feedback-header">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="d-flex align-items-center">
                        <div className="feedback-header-icon me-3" style={{ background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)` }}>
                            <i className={theme.icon}></i>
                        </div>
                        <div>
                            <h4 className="mb-1 fw-bold" style={{ color: theme.primary }}>{theme.title}</h4>
                            <small className="text-muted">Share your experience and help us improve</small>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="feedback-tabs mb-4">
                <div className="nav nav-pills" role="tablist">
                    <button
                        className={`nav-link ${activeTab === 'submit' ? 'active' : ''}`}
                        onClick={() => setActiveTab('submit')}
                        style={{
                            backgroundColor: activeTab === 'submit' ? theme.primary : 'transparent',
                            borderColor: theme.primary,
                            color: activeTab === 'submit' ? 'white' : theme.primary
                        }}
                    >
                        <i className="fas fa-plus me-2"></i>
                        Submit Feedback
                    </button>
                    {showUserFeedback && (
                        <button
                            className={`nav-link ${activeTab === 'history' ? 'active' : ''}`}
                            onClick={() => setActiveTab('history')}
                            style={{
                                backgroundColor: activeTab === 'history' ? theme.primary : 'transparent',
                                borderColor: theme.primary,
                                color: activeTab === 'history' ? 'white' : theme.primary
                            }}
                        >
                            <i className="fas fa-history me-2"></i>
                            My Feedback ({userFeedback.length})
                        </button>
                    )}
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

            {/* Tab Content */}
            <div className="feedback-content">
                {activeTab === 'submit' && (
                    <div className="feedback-submit-tab">
                        <div className="feedback-form-card">
                            <form onSubmit={handleSubmit}>
                                {/* Rating Section */}
                                <div className="form-section mb-4">
                                    <label className="form-label fw-bold mb-3">
                                        <i className="fas fa-star me-2" style={{ color: theme.primary }}></i>
                                        Overall Rating *
                                    </label>
                                    <div className="rating-container">
                                        <StarRating
                                            rating={feedbackForm.rating}
                                            onRatingChange={handleRatingChange}
                                            size="large"
                                            showLabel
                                        />
                                    </div>
                                </div>



                                {/* Comment Section */}
                                <div className="form-section mb-4">
                                    <label className="form-label fw-bold mb-3">
                                        <i className="fas fa-comment me-2" style={{ color: theme.primary }}></i>
                                        Your Feedback *
                                    </label>
                                    <textarea
                                        className="form-control feedback-textarea"
                                        rows="5"
                                        placeholder="Please share your detailed feedback, suggestions, or concerns..."
                                        value={feedbackForm.comment}
                                        onChange={(e) => handleFormChange('comment', e.target.value)}
                                        maxLength="1000"
                                        style={{ borderColor: theme.primary + '40' }}
                                    />
                                    <div className="form-text d-flex justify-content-between">
                                        <span>Minimum 10 characters required</span>
                                        <span>{feedbackForm.comment.length}/1000</span>
                                    </div>
                                </div>

                                {/* Anonymous Option */}
                                <div className="form-section mb-4">
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="anonymousCheck"
                                            checked={feedbackForm.anonymous}
                                            onChange={(e) => handleFormChange('anonymous', e.target.checked)}
                                        />
                                        <label className="form-check-label" htmlFor="anonymousCheck">
                                            Submit feedback anonymously
                                        </label>
                                    </div>
                                    <small className="text-muted">
                                        Your identity will be hidden from administrators
                                    </small>
                                </div>

                                {/* Submit Button */}
                                <div className="form-section">
                                    <div className="d-grid gap-2">
                                        <button
                                            type="submit"
                                            className="btn btn-lg"
                                            disabled={loading}
                                            style={{
                                                background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                                                border: 'none',
                                                color: 'white'
                                            }}
                                        >
                                            {loading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                    Submitting...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fas fa-paper-plane me-2"></i>
                                                    Submit Feedback
                                                </>
                                            )}
                                        </button>


                                    </div>
                                </div>


                            </form>
                        </div>
                    </div>
                )}

                {/* User Feedback History Tab */}
                {activeTab === 'history' && showUserFeedback && (
                    <div className="feedback-history-tab">
                        {loading ? (
                            <div className="text-center py-5">
                                <div className="spinner-border" style={{ color: theme.primary }} role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                                <p className="mt-3 text-muted">Loading your feedback history...</p>
                            </div>
                        ) : userFeedback.length > 0 ? (
                            <div className="feedback-history-list">
                                <div className="mb-3 p-3 bg-light rounded">
                                    <h6 className="mb-2">
                                        <i className="fas fa-info-circle me-2 text-primary"></i>
                                        Feedback Found: {userFeedback.length} item(s)
                                    </h6>
                                    <small className="text-muted">
                                        Showing feedback for user: <strong>{sessionStorage.getItem('username')}</strong>
                                    </small>
                                </div>
                                {userFeedback.map((feedback, index) => {
                                    // Try multiple field name variations to find the correct ones
                                    const feedbackId = feedback.FeedbackId || feedback.feedbackId || feedback.id || index;
                                    const rating = feedback.Rating || feedback.rating || 0;
                                    const comment = feedback.Comments || feedback.comments || feedback.comment || 'No comment provided';
                                    const username = feedback.Username || feedback.username || feedback.userName || 'Unknown';
                                    const createdAt = feedback.CreatedAt || feedback.createdAt || feedback.created_at || new Date();

                                    // Log what we're actually using for this item
                                    console.log(`🔍 DISPLAYING FEEDBACK ${index + 1}:`, {
                                        id: feedbackId,
                                        rating: rating,
                                        comment: comment,
                                        username: username,
                                        createdAt: createdAt
                                    });

                                    return (
                                        <div key={feedbackId} className="feedback-history-item">
                                            <div className="feedback-item-header">
                                                <div className="d-flex justify-content-between align-items-start">
                                                    <div className="feedback-meta">
                                                        <div className="d-flex align-items-center gap-3 mb-2">
                                                            <StarRating
                                                                rating={rating}
                                                                readonly
                                                                size="small"
                                                                showLabel={false}
                                                            />
                                                            <span className="feedback-category">
                                                                <i className="fas fa-comment-alt me-2" style={{ color: theme.primary }}></i>
                                                                General Feedback
                                                            </span>
                                                        </div>
                                                        <small className="text-muted">
                                                            {FeedbackService.formatFeedbackDate(createdAt)}
                                                        </small>
                                                    </div>
                                                    <div className="feedback-status">
                                                        <span
                                                            className="badge"
                                                            style={{
                                                                backgroundColor: '#28a745',
                                                                color: 'white'
                                                            }}
                                                        >
                                                            <i className="fas fa-check me-1"></i>
                                                            Submitted
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="feedback-item-content">
                                                <p className="feedback-comment">{comment}</p>
                                                <div className="feedback-details mt-2">
                                                    <small className="text-muted">
                                                        <i className="fas fa-user me-1"></i>
                                                        Submitted by: <strong>{username}</strong>
                                                    </small>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="no-feedback-history">
                                <div className="text-center py-5">
                                    <div className="no-feedback-icon mb-3">
                                        <i className="fas fa-comment-slash"></i>
                                    </div>
                                    <h5 className="text-muted mb-2">No Feedback History</h5>
                                    <p className="text-muted">
                                        You haven't submitted any feedback yet. Share your experience to help us improve!
                                    </p>
                                    <button
                                        className="btn btn-outline-primary"
                                        onClick={() => setActiveTab('submit')}
                                        style={{ borderColor: theme.primary, color: theme.primary }}
                                    >
                                        <i className="fas fa-plus me-2"></i>
                                        Submit Your First Feedback
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeedbackModule;
