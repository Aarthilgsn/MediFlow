/**
 * MediFlow HMS - Admin Feedback Management
 *
 * Simple admin interface for viewing all user feedback
 *
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React, { useState, useEffect } from 'react';
import { CompactStarRating } from './StarRating';
import FeedbackService from './FeedbackService';
import './AdminFeedbackManagement.css';

const AdminFeedbackManagement = () => {
    const [allFeedback, setAllFeedback] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAllFeedback();
    }, []);

    const fetchAllFeedback = async () => {
        try {
            setLoading(true);
            setError(''); // Clear any previous errors
            console.log('🔄 Admin fetching all feedback...');

            const feedback = await FeedbackService.getAllFeedback();
            console.log('✅ Admin received feedback:', feedback.length, 'items');

            setAllFeedback(feedback);

            if (feedback.length === 0) {
                console.log('ℹ️ No feedback found in the system');
            }
        } catch (error) {
            console.error('❌ Error fetching feedback for admin:', error);

            let errorMessage = 'Failed to load feedback data';

            if (error.message.includes('Failed to load feedback')) {
                errorMessage = error.message;
            } else if (error.response?.status === 401) {
                errorMessage = 'Authentication failed. Please log in again.';
            } else if (error.response?.status === 403) {
                errorMessage = 'Access denied. Admin privileges required.';
            } else if (error.response?.status === 404) {
                errorMessage = 'Feedback endpoint not found. Please check backend configuration.';
            } else if (error.response?.status >= 500) {
                errorMessage = 'Server error. Please try again later.';
            } else if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
                errorMessage = 'Network error. Please check your connection and ensure the backend server is running.';
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="admin-feedback-loading">
                <div className="text-center py-5">
                    <div className="spinner-border text-primary mb-3" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="text-muted">Loading feedback data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-feedback-management">
            {/* Header */}
            <div className="admin-feedback-header">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="d-flex align-items-center">
                        <div className="admin-feedback-header-icon me-3">
                            <i className="fas fa-user-shield"></i>
                        </div>
                        <div>
                            <h4 className="mb-1 fw-bold" style={{ color: '#0F828C' }}>Admin Feedback Management</h4>
                            <small className="text-muted">View all user feedback</small>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={fetchAllFeedback}
                            disabled={loading}
                        >
                            <i className="fas fa-sync-alt me-2"></i>
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    {error}
                    <button type="button" className="btn-close" onClick={() => setError('')}></button>
                </div>
            )}

            {/* Statistics Summary */}
            <div className="row g-3 mb-4">
                <div className="col-md-3">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body text-center">
                            <div className="h4 mb-1" style={{ color: '#0F828C' }}>{allFeedback.length}</div>
                            <div className="small text-muted">Total Feedbacks</div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body text-center">
                            <div className="h4 mb-1" style={{ color: '#78B9B5' }}>
                                {allFeedback.length > 0 ?
                                    (allFeedback.reduce((sum, f) => sum + f.rating, 0) / allFeedback.length).toFixed(1) :
                                    '0.0'
                                }
                            </div>
                            <div className="small text-muted">Average Rating</div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body text-center">
                            <div className="h4 mb-1" style={{ color: '#17a2b8' }}>
                                {allFeedback.filter(f => f.rating >= 4).length}
                            </div>
                            <div className="small text-muted">Positive Reviews</div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body text-center">
                            <div className="h4 mb-1" style={{ color: '#28a745' }}>
                                {new Set(allFeedback.map(f => f.userRole)).size}
                            </div>
                            <div className="small text-muted">User Types</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Feedback List */}
            <div className="feedback-list">
                {allFeedback.length > 0 ? (
                    <div className="row g-3">
                        {allFeedback
                            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                            .map(feedback => (
                            <div key={feedback.feedbackId} className="col-12">
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start mb-3">
                                            <div className="d-flex align-items-center gap-3">
                                                <CompactStarRating rating={feedback.rating} />
                                                <span className="badge bg-light text-dark">
                                                    <i className="fas fa-user me-1"></i>
                                                    {feedback.userRole || 'User'}
                                                </span>
                                                {feedback.category && (
                                                    <span className="badge" style={{ backgroundColor: '#78B9B5' }}>
                                                        <i className="fas fa-tag me-1"></i>
                                                        {feedback.category}
                                                    </span>
                                                )}
                                            </div>
                                            <small className="text-muted">
                                                {new Date(feedback.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </small>
                                        </div>

                                        <div className="feedback-content">
                                            <p className="mb-2 text-dark">{feedback.comment || feedback.comments}</p>
                                        </div>

                                        <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                                            <div className="d-flex align-items-center gap-2">
                                                <span className="small text-muted">
                                                    <i className="fas fa-user-circle me-1"></i>
                                                    {feedback.anonymous ? 'Anonymous User' : (feedback.userName || 'User')}
                                                </span>
                                                {feedback.status && (
                                                    <span className={`badge ${
                                                        feedback.status === 'Resolved' ? 'bg-success' :
                                                        feedback.status === 'In Progress' ? 'bg-warning' :
                                                        'bg-secondary'
                                                    }`}>
                                                        {feedback.status}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="small text-muted">
                                                ID: {feedback.feedbackId}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-5">
                        <div className="mb-4">
                            <i className="fas fa-comments fa-4x text-muted opacity-25"></i>
                        </div>
                        <h5 className="text-muted mb-2">No Feedback Available</h5>
                        <p className="text-muted">No user feedback has been submitted yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminFeedbackManagement;
