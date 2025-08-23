/**
 * MediFlow HMS - Feedback Analytics Dashboard
 * 
 * Analytics view for admins to track feedback trends, ratings, and user satisfaction metrics
 * Provides comprehensive insights into user feedback patterns
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React, { useState, useEffect } from 'react';
import { AverageRating } from './StarRating';
import FeedbackService from './FeedbackService';
import './FeedbackAnalytics.css';

const FeedbackAnalytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [allFeedback, setAllFeedback] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [timeRange, setTimeRange] = useState('30'); // days

    useEffect(() => {
        fetchAnalyticsData();
    }, [timeRange]);

    const fetchAnalyticsData = async () => {
        try {
            setLoading(true);
            setError('');

            // Fetch all feedback
            const feedback = await FeedbackService.getAllFeedback();
            setAllFeedback(feedback);

            // Filter by time range
            const filteredFeedback = filterByTimeRange(feedback, timeRange);

            // Calculate analytics
            const analyticsData = calculateAnalytics(filteredFeedback);
            setAnalytics(analyticsData);

        } catch (error) {
            console.error('Error fetching analytics:', error);
            setError('Failed to load analytics data');
        } finally {
            setLoading(false);
        }
    };

    const filterByTimeRange = (feedback, days) => {
        if (days === 'all') return feedback;
        
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));
        
        return feedback.filter(f => new Date(f.createdAt) >= cutoffDate);
    };

    const calculateAnalytics = (feedback) => {
        const total = feedback.length;
        const averageRating = FeedbackService.calculateAverageRating(feedback);
        const ratingBreakdown = FeedbackService.getRatingBreakdown(feedback);

        // Category breakdown
        const categoryBreakdown = feedback.reduce((acc, f) => {
            acc[f.category] = (acc[f.category] || 0) + 1;
            return acc;
        }, {});

        // User role breakdown
        const userRoleBreakdown = feedback.reduce((acc, f) => {
            acc[f.userRole] = (acc[f.userRole] || 0) + 1;
            return acc;
        }, {});

        // Status breakdown
        const statusBreakdown = feedback.reduce((acc, f) => {
            acc[f.status] = (acc[f.status] || 0) + 1;
            return acc;
        }, {});

        // Trends (last 7 days)
        const trends = calculateTrends(feedback);

        // Satisfaction metrics
        const satisfaction = {
            positive: feedback.filter(f => f.rating >= 4).length,
            neutral: feedback.filter(f => f.rating === 3).length,
            negative: feedback.filter(f => f.rating <= 2).length
        };

        return {
            total,
            averageRating,
            ratingBreakdown,
            categoryBreakdown,
            userRoleBreakdown,
            statusBreakdown,
            trends,
            satisfaction
        };
    };

    const calculateTrends = (feedback) => {
        const last7Days = [];
        const today = new Date();
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const dayFeedback = feedback.filter(f => 
                f.createdAt.split('T')[0] === dateStr
            );
            
            last7Days.push({
                date: dateStr,
                count: dayFeedback.length,
                averageRating: FeedbackService.calculateAverageRating(dayFeedback) || 0
            });
        }
        
        return last7Days;
    };

    if (loading) {
        return (
            <div className="feedback-analytics-loading">
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading analytics...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="feedback-analytics-error">
                <div className="alert alert-danger">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    {error}
                </div>
            </div>
        );
    }

    const categories = FeedbackService.getFeedbackCategories();

    return (
        <div className="feedback-analytics">
            {/* Header */}
            <div className="analytics-header mb-4">
                <div className="d-flex justify-content-between align-items-center">
                    <div>
                        <h4 className="mb-1 fw-bold text-primary">Feedback Analytics</h4>
                        <small className="text-muted">Insights and trends from user feedback</small>
                    </div>
                    <div className="time-range-selector">
                        <select
                            className="form-select"
                            value={timeRange}
                            onChange={(e) => setTimeRange(e.target.value)}
                        >
                            <option value="7">Last 7 days</option>
                            <option value="30">Last 30 days</option>
                            <option value="90">Last 90 days</option>
                            <option value="all">All time</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Key Metrics */}
            <div className="row g-4 mb-4">
                <div className="col-lg-3 col-md-6">
                    <div className="metric-card">
                        <div className="metric-icon bg-primary">
                            <i className="fas fa-comments"></i>
                        </div>
                        <div className="metric-content">
                            <h3 className="metric-number">{analytics.total}</h3>
                            <p className="metric-label">Total Feedback</p>
                        </div>
                    </div>
                </div>
                <div className="col-lg-3 col-md-6">
                    <div className="metric-card">
                        <div className="metric-icon bg-warning">
                            <i className="fas fa-star"></i>
                        </div>
                        <div className="metric-content">
                            <h3 className="metric-number">{analytics.averageRating.toFixed(1)}</h3>
                            <p className="metric-label">Average Rating</p>
                        </div>
                    </div>
                </div>
                <div className="col-lg-3 col-md-6">
                    <div className="metric-card">
                        <div className="metric-icon bg-success">
                            <i className="fas fa-thumbs-up"></i>
                        </div>
                        <div className="metric-content">
                            <h3 className="metric-number">
                                {analytics.total > 0 ? Math.round((analytics.satisfaction.positive / analytics.total) * 100) : 0}%
                            </h3>
                            <p className="metric-label">Satisfaction Rate</p>
                        </div>
                    </div>
                </div>
                <div className="col-lg-3 col-md-6">
                    <div className="metric-card">
                        <div className="metric-icon bg-info">
                            <i className="fas fa-clock"></i>
                        </div>
                        <div className="metric-content">
                            <h3 className="metric-number">{analytics.statusBreakdown.pending || 0}</h3>
                            <p className="metric-label">Pending Review</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="row g-4 mb-4">
                {/* Rating Distribution */}
                <div className="col-lg-6">
                    <div className="analytics-card">
                        <h5 className="card-title mb-3">
                            <i className="fas fa-chart-bar me-2 text-primary"></i>
                            Rating Distribution
                        </h5>
                        <AverageRating
                            averageRating={analytics.averageRating}
                            totalReviews={analytics.total}
                            showBreakdown={true}
                            ratingBreakdown={analytics.ratingBreakdown}
                        />
                    </div>
                </div>

                {/* Category Breakdown */}
                <div className="col-lg-6">
                    <div className="analytics-card">
                        <h5 className="card-title mb-3">
                            <i className="fas fa-tags me-2 text-primary"></i>
                            Feedback by Category
                        </h5>
                        <div className="category-breakdown">
                            {categories.map(category => {
                                const count = analytics.categoryBreakdown[category.value] || 0;
                                const percentage = analytics.total > 0 ? (count / analytics.total) * 100 : 0;
                                
                                return (
                                    <div key={category.value} className="category-item">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <span className="category-name">
                                                <i className={category.icon + ' me-2'}></i>
                                                {category.label}
                                            </span>
                                            <span className="category-count">{count}</span>
                                        </div>
                                        <div className="progress">
                                            <div 
                                                className="progress-bar"
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* User Role and Status Breakdown */}
            <div className="row g-4">
                <div className="col-lg-6">
                    <div className="analytics-card">
                        <h5 className="card-title mb-3">
                            <i className="fas fa-users me-2 text-primary"></i>
                            Feedback by User Role
                        </h5>
                        <div className="role-breakdown">
                            {['Patient', 'Doctor', 'Admin'].map(role => {
                                const count = analytics.userRoleBreakdown[role] || 0;
                                const percentage = analytics.total > 0 ? (count / analytics.total) * 100 : 0;
                                
                                return (
                                    <div key={role} className="role-item">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <span className="role-name">
                                                <i className={`fas fa-${role === 'Patient' ? 'user-injured' : role === 'Doctor' ? 'user-md' : 'user-shield'} me-2`}></i>
                                                {role}
                                            </span>
                                            <span className="role-count">{count} ({percentage.toFixed(1)}%)</span>
                                        </div>
                                        <div className="progress">
                                            <div 
                                                className="progress-bar bg-info"
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="analytics-card">
                        <h5 className="card-title mb-3">
                            <i className="fas fa-tasks me-2 text-primary"></i>
                            Status Overview
                        </h5>
                        <div className="status-breakdown">
                            {FeedbackService.getFeedbackStatuses().map(status => {
                                const count = analytics.statusBreakdown[status.value] || 0;
                                const percentage = analytics.total > 0 ? (count / analytics.total) * 100 : 0;
                                
                                return (
                                    <div key={status.value} className="status-item">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <span className="status-name">
                                                <i className={status.icon + ' me-2'} style={{ color: status.color }}></i>
                                                {status.label}
                                            </span>
                                            <span className="status-count">{count}</span>
                                        </div>
                                        <div className="progress">
                                            <div 
                                                className="progress-bar"
                                                style={{ 
                                                    width: `${percentage}%`,
                                                    backgroundColor: status.color
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeedbackAnalytics;
