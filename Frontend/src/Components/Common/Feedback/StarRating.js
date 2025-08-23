/**
 * MediFlow HMS - Star Rating Component
 * 
 * Interactive star rating component with hover effects and visual feedback
 * Supports both display and input modes
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React, { useState } from 'react';
import './StarRating.css';

const StarRating = ({ 
    rating = 0, 
    onRatingChange, 
    maxRating = 5, 
    size = 'medium', 
    readonly = false,
    showLabel = true,
    className = ''
}) => {
    const [hoverRating, setHoverRating] = useState(0);
    const [isHovering, setIsHovering] = useState(false);

    const handleStarClick = (starValue) => {
        if (!readonly && onRatingChange) {
            onRatingChange(starValue);
        }
    };

    const handleStarHover = (starValue) => {
        if (!readonly) {
            setHoverRating(starValue);
            setIsHovering(true);
        }
    };

    const handleMouseLeave = () => {
        if (!readonly) {
            setHoverRating(0);
            setIsHovering(false);
        }
    };

    const getRatingLabel = (ratingValue) => {
        const labels = {
            1: 'Poor',
            2: 'Fair', 
            3: 'Good',
            4: 'Very Good',
            5: 'Excellent'
        };
        return labels[ratingValue] || 'No Rating';
    };

    const getSizeClass = () => {
        const sizeClasses = {
            small: 'star-rating-small',
            medium: 'star-rating-medium',
            large: 'star-rating-large'
        };
        return sizeClasses[size] || sizeClasses.medium;
    };

    const currentRating = isHovering ? hoverRating : rating;

    return (
        <div className={`star-rating ${getSizeClass()} ${readonly ? 'readonly' : 'interactive'} ${className}`}>
            <div 
                className="stars-container"
                onMouseLeave={handleMouseLeave}
            >
                {[...Array(maxRating)].map((_, index) => {
                    const starValue = index + 1;
                    const isFilled = starValue <= currentRating;
                    const isHalfFilled = !Number.isInteger(currentRating) && 
                                       starValue === Math.ceil(currentRating) && 
                                       starValue > currentRating;

                    return (
                        <button
                            key={index}
                            type="button"
                            className={`star ${isFilled ? 'filled' : ''} ${isHalfFilled ? 'half-filled' : ''}`}
                            onClick={() => handleStarClick(starValue)}
                            onMouseEnter={() => handleStarHover(starValue)}
                            disabled={readonly}
                            aria-label={`Rate ${starValue} out of ${maxRating} stars`}
                        >
                            <i className="fas fa-star"></i>
                            {isHalfFilled && (
                                <i className="fas fa-star-half-alt half-star"></i>
                            )}
                        </button>
                    );
                })}
            </div>

            {showLabel && (
                <div className="rating-info">
                    <span className="rating-label">
                        {getRatingLabel(Math.round(currentRating))}
                    </span>
                    <span className="rating-value">
                        ({currentRating.toFixed(1)}/{maxRating})
                    </span>
                </div>
            )}

            {!readonly && isHovering && (
                <div className="rating-tooltip">
                    Click to rate {hoverRating} star{hoverRating !== 1 ? 's' : ''}
                </div>
            )}
        </div>
    );
};

// Compact version for display in lists
export const CompactStarRating = ({ rating, maxRating = 5, className = '' }) => {
    return (
        <div className={`compact-star-rating ${className}`}>
            {[...Array(maxRating)].map((_, index) => {
                const starValue = index + 1;
                const isFilled = starValue <= rating;
                const isHalfFilled = !Number.isInteger(rating) && 
                                   starValue === Math.ceil(rating) && 
                                   starValue > rating;

                return (
                    <span
                        key={index}
                        className={`compact-star ${isFilled ? 'filled' : ''} ${isHalfFilled ? 'half-filled' : ''}`}
                    >
                        <i className="fas fa-star"></i>
                    </span>
                );
            })}
            <span className="compact-rating-value">
                {rating.toFixed(1)}
            </span>
        </div>
    );
};

// Average rating display component
export const AverageRating = ({ 
    averageRating, 
    totalReviews, 
    maxRating = 5, 
    showBreakdown = false,
    ratingBreakdown = {} 
}) => {
    return (
        <div className="average-rating">
            <div className="average-rating-header">
                <div className="average-score">
                    <span className="score-number">{averageRating.toFixed(1)}</span>
                    <span className="score-max">/{maxRating}</span>
                </div>
                <div className="average-stars">
                    <CompactStarRating rating={averageRating} maxRating={maxRating} />
                </div>
                <div className="total-reviews">
                    Based on {totalReviews} review{totalReviews !== 1 ? 's' : ''}
                </div>
            </div>

            {showBreakdown && Object.keys(ratingBreakdown).length > 0 && (
                <div className="rating-breakdown">
                    {[5, 4, 3, 2, 1].map(stars => (
                        <div key={stars} className="breakdown-row">
                            <span className="breakdown-stars">{stars} stars</span>
                            <div className="breakdown-bar">
                                <div 
                                    className="breakdown-fill"
                                    style={{ 
                                        width: `${totalReviews > 0 ? (ratingBreakdown[stars] || 0) / totalReviews * 100 : 0}%` 
                                    }}
                                ></div>
                            </div>
                            <span className="breakdown-count">
                                {ratingBreakdown[stars] || 0}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StarRating;
