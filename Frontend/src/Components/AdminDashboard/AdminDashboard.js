// JavaScript source code
import React, { useState, useEffect, useCallback } from 'react';
import './AdminDashboard.css';
import { Link } from 'react-router-dom';
import NavBar from '../NavBar/navbar';
import axios from 'axios';

const AdminDashboard = () => {
    const [dashboardData, setDashboardData] = useState({
        totalDoctors: 0,
        totalPatients: 0,
        totalAppointments: 0,
        totalFeedbacks: 0,
        recentAppointments: [],
        doctorSpecialties: {},
        appointmentsByStatus: {},
        monthlyStats: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const token = sessionStorage.getItem('token');

    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            // Fetch all data in parallel
            const [doctorsRes, patientsRes, appointmentsRes, feedbackRes] = await Promise.allSettled([
                axios.get("https://localhost:7283/ViewAllDoctors", {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get("https://localhost:7283/ViewAllPatients", {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get("https://localhost:7283/ViewAllTheAppointments", {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get("https://localhost:7283/api/Feedback", {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            // Process doctors data
            const doctors = doctorsRes.status === 'fulfilled' ? doctorsRes.value.data : [];
            const doctorSpecialties = doctors.reduce((acc, doctor) => {
                // Normalize specialty names to handle case variations
                const normalizedSpecialty = doctor.speciality.toLowerCase().trim();
                const displaySpecialty = normalizedSpecialty.charAt(0).toUpperCase() + normalizedSpecialty.slice(1);
                acc[displaySpecialty] = (acc[displaySpecialty] || 0) + 1;
                return acc;
            }, {});

            // Process patients data
            const patients = patientsRes.status === 'fulfilled' ? patientsRes.value.data : [];

            // Process appointments data
            const appointments = appointmentsRes.status === 'fulfilled' ? appointmentsRes.value.data : [];
            const appointmentsByStatus = appointments.reduce((acc, apt) => {
                const status = apt.status || 'Scheduled';
                acc[status] = (acc[status] || 0) + 1;
                return acc;
            }, {});

            // Get recent appointments (last 5) with doctor and patient names
            const recentAppointmentsWithNames = await Promise.all(
                appointments
                    .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
                    .slice(0, 5)
                    .map(async (appointment) => {
                        try {
                            // Fetch doctor and patient names
                            const [doctorRes, patientRes] = await Promise.allSettled([
                                axios.get(`https://localhost:7283/ViewDoctorById?id=${appointment.doctorId}`, {
                                    headers: { Authorization: `Bearer ${token}` }
                                }),
                                axios.get(`https://localhost:7283/ViewPatientById?id=${appointment.patientId}`, {
                                    headers: { Authorization: `Bearer ${token}` }
                                })
                            ]);

                            return {
                                ...appointment,
                                doctorName: doctorRes.status === 'fulfilled' ? doctorRes.value.data.doctorName : 'Unknown Doctor',
                                patientName: patientRes.status === 'fulfilled' ? patientRes.value.data.patientName : 'Unknown Patient'
                            };
                        } catch (error) {
                            console.error('Error fetching names for appointment:', appointment.appointmentId, error);
                            return {
                                ...appointment,
                                doctorName: 'Unknown Doctor',
                                patientName: 'Unknown Patient'
                            };
                        }
                    })
            );

            // Process feedback data
            const feedbacks = feedbackRes.status === 'fulfilled' ? feedbackRes.value.data : [];

            // Generate monthly stats for the last 6 months
            const monthlyStats = generateMonthlyStats(appointments);

            setDashboardData({
                totalDoctors: doctors.length,
                totalPatients: patients.length,
                totalAppointments: appointments.length,
                totalFeedbacks: feedbacks.length,
                recentAppointments: recentAppointmentsWithNames,
                doctorSpecialties,
                appointmentsByStatus,
                monthlyStats
            });

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    }, [token]);

    // Fetch all dashboard data
    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const generateMonthlyStats = (appointments) => {
        const months = [];
        const now = new Date();

        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthName = date.toLocaleDateString('en-US', { month: 'short' });
            const monthAppointments = appointments.filter(apt => {
                const aptDate = new Date(apt.appointmentDate);
                return aptDate.getMonth() === date.getMonth() &&
                       aptDate.getFullYear() === date.getFullYear();
            });

            months.push({
                month: monthName,
                appointments: monthAppointments.length
            });
        }

        return months;
    };

    if (loading) {
        return (
            <div className="min-vh-100 d-flex flex-column bg-light">
                <NavBar />
                <div className="flex-grow-1 d-flex align-items-center justify-content-center">
                    <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3 text-muted">Loading dashboard data...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <NavBar />

            {/* Main Admin Dashboard Section */}
            <div className="flex-grow-1 admin-main-section" style={{ paddingTop: '100px' }}>
                <div className="container-fluid px-4">
                    {error && (
                        <div className="alert alert-danger alert-dismissible fade show" role="alert">
                            <i className="fas fa-exclamation-triangle me-2"></i>
                            {error}
                            <button type="button" className="btn-close" onClick={() => setError('')}></button>
                        </div>
                    )}

                    {/* Header Section */}
                    <div className="row mb-4">
                        <div className="col-12">
                            <div className="d-flex align-items-center justify-content-between">
                                <div>
                                    <h1 className="display-5 fw-bold mb-2" style={{ color: '#0F828C' }}>
                                        <i className="fas fa-user-shield me-3"></i>
                                        MediFlow Admin Dashboard
                                    </h1>
                                    <p className="lead text-muted mb-0">Hospital Management System Overview</p>
                                </div>
                                <div className="text-end">
                                    <button
                                        className="btn btn-outline-primary btn-sm"
                                        onClick={fetchDashboardData}
                                        disabled={loading}
                                    >
                                        <i className="fas fa-sync-alt me-2"></i>
                                        Refresh Data
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="row g-4 mb-4">
                        <div className="col-xl-3 col-md-6">
                            <div className="card border-0 shadow-sm h-100" style={{ borderLeft: '4px solid #0F828C' }}>
                                <div className="card-body">
                                    <div className="d-flex align-items-center">
                                        <div className="flex-shrink-0">
                                            <div className="rounded-circle p-3" style={{ backgroundColor: '#0F828C', color: 'white' }}>
                                                <i className="fas fa-user-doctor fa-lg"></i>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1 ms-3">
                                            <div className="small text-muted">Total Doctors</div>
                                            <div className="h4 mb-0 fw-bold" style={{ color: '#0F828C' }}>
                                                {dashboardData.totalDoctors}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-3 col-md-6">
                            <div className="card border-0 shadow-sm h-100" style={{ borderLeft: '4px solid #78B9B5' }}>
                                <div className="card-body">
                                    <div className="d-flex align-items-center">
                                        <div className="flex-shrink-0">
                                            <div className="rounded-circle p-3" style={{ backgroundColor: '#78B9B5', color: 'white' }}>
                                                <i className="fas fa-users fa-lg"></i>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1 ms-3">
                                            <div className="small text-muted">Total Patients</div>
                                            <div className="h4 mb-0 fw-bold" style={{ color: '#78B9B5' }}>
                                                {dashboardData.totalPatients}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-3 col-md-6">
                            <div className="card border-0 shadow-sm h-100" style={{ borderLeft: '4px solid #17a2b8' }}>
                                <div className="card-body">
                                    <div className="d-flex align-items-center">
                                        <div className="flex-shrink-0">
                                            <div className="rounded-circle p-3" style={{ backgroundColor: '#17a2b8', color: 'white' }}>
                                                <i className="fas fa-calendar-check fa-lg"></i>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1 ms-3">
                                            <div className="small text-muted">Total Appointments</div>
                                            <div className="h4 mb-0 fw-bold" style={{ color: '#17a2b8' }}>
                                                {dashboardData.totalAppointments}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-3 col-md-6">
                            <div className="card border-0 shadow-sm h-100" style={{ borderLeft: '4px solid #28a745' }}>
                                <div className="card-body">
                                    <div className="d-flex align-items-center">
                                        <div className="flex-shrink-0">
                                            <div className="rounded-circle p-3" style={{ backgroundColor: '#28a745', color: 'white' }}>
                                                <i className="fas fa-comments fa-lg"></i>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1 ms-3">
                                            <div className="small text-muted">Total Feedbacks</div>
                                            <div className="h4 mb-0 fw-bold" style={{ color: '#28a745' }}>
                                                {dashboardData.totalFeedbacks}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Charts and Analytics Row */}
                    <div className="row g-4 mb-4">
                        {/* Doctor Specialties Chart */}
                        <div className="col-lg-6">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-header bg-white border-0 pb-0">
                                    <h5 className="card-title mb-0" style={{ color: '#0F828C' }}>
                                        <i className="fas fa-chart-pie me-2"></i>
                                        Doctor Specialties Distribution
                                    </h5>
                                </div>
                                <div className="card-body">
                                    {Object.keys(dashboardData.doctorSpecialties).length > 0 ? (
                                        <div className="row">
                                            <div className="col-md-6">
                                                <div className="pie-chart-container">
                                                    <div className="pie-chart-wrapper">
                                                        <svg className="pie-chart-svg" viewBox="0 0 200 200" width="280" height="280">
                                                            {Object.entries(dashboardData.doctorSpecialties).map(([specialty, count], index) => {
                                                                const colors = ['#0F828C', '#78B9B5', '#17a2b8', '#28a745', '#ffc107', '#dc3545'];
                                                                const color = colors[index % colors.length];
                                                                const percentage = (count / dashboardData.totalDoctors) * 100;

                                                                // Calculate angles for pie slices
                                                                const total = dashboardData.totalDoctors;
                                                                const angle = (count / total) * 360;
                                                                const startAngle = Object.entries(dashboardData.doctorSpecialties)
                                                                    .slice(0, index)
                                                                    .reduce((sum, [, c]) => sum + (c / total) * 360, 0);

                                                                const radius = 80;
                                                                const centerX = 100;
                                                                const centerY = 100;

                                                                const startAngleRad = (startAngle - 90) * Math.PI / 180;
                                                                const endAngleRad = (startAngle + angle - 90) * Math.PI / 180;

                                                                const x1 = centerX + radius * Math.cos(startAngleRad);
                                                                const y1 = centerY + radius * Math.sin(startAngleRad);
                                                                const x2 = centerX + radius * Math.cos(endAngleRad);
                                                                const y2 = centerY + radius * Math.sin(endAngleRad);

                                                                const largeArcFlag = angle > 180 ? 1 : 0;

                                                                const pathData = [
                                                                    `M ${centerX} ${centerY}`,
                                                                    `L ${x1} ${y1}`,
                                                                    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                                                                    'Z'
                                                                ].join(' ');

                                                                return (
                                                                    <path
                                                                        key={specialty}
                                                                        d={pathData}
                                                                        fill={color}
                                                                        stroke="white"
                                                                        strokeWidth="2"
                                                                        className="pie-slice-path"
                                                                        style={{
                                                                            transition: 'all 0.3s ease',
                                                                            cursor: 'pointer',
                                                                            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
                                                                        }}
                                                                        onMouseEnter={(e) => {
                                                                            e.target.style.filter = 'drop-shadow(0 4px 8px rgba(0,0,0,0.2)) brightness(1.1)';
                                                                            e.target.style.transform = 'scale(1.05)';
                                                                            e.target.style.transformOrigin = '100px 100px';

                                                                            // Show tooltip
                                                                            const tooltip = document.createElement('div');
                                                                            tooltip.className = 'pie-tooltip';
                                                                            tooltip.innerHTML = `
                                                                                <strong>${specialty}</strong><br>
                                                                                ${count} doctors (${percentage.toFixed(1)}%)<br>
                                                                                <small>Hover for details</small>
                                                                            `;
                                                                            tooltip.style.cssText = `
                                                                                position: fixed;
                                                                                background: linear-gradient(135deg, rgba(15, 130, 140, 0.95) 0%, rgba(120, 185, 181, 0.95) 100%);
                                                                                color: white;
                                                                                padding: 10px 14px;
                                                                                border-radius: 8px;
                                                                                font-size: 13px;
                                                                                font-weight: 500;
                                                                                z-index: 1000;
                                                                                pointer-events: none;
                                                                                box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
                                                                                backdrop-filter: blur(10px);
                                                                                border: 1px solid rgba(255, 255, 255, 0.2);
                                                                                max-width: 220px;
                                                                                text-align: center;
                                                                                line-height: 1.4;
                                                                            `;
                                                                            document.body.appendChild(tooltip);
                                                                            e.target.tooltipElement = tooltip;

                                                                            const updateTooltipPosition = (event) => {
                                                                                tooltip.style.left = (event.clientX + 15) + 'px';
                                                                                tooltip.style.top = (event.clientY - 15) + 'px';
                                                                            };
                                                                            updateTooltipPosition(e);
                                                                            e.target.addEventListener('mousemove', updateTooltipPosition);
                                                                        }}
                                                                        onMouseLeave={(e) => {
                                                                            e.target.style.filter = 'drop-shadow(0 2px 4px rgba(0,0,0,0.1)) brightness(1)';
                                                                            e.target.style.transform = 'scale(1)';

                                                                            // Remove tooltip
                                                                            if (e.target.tooltipElement) {
                                                                                document.body.removeChild(e.target.tooltipElement);
                                                                                e.target.tooltipElement = null;
                                                                            }
                                                                        }}
                                                                    />
                                                                );
                                                            })}
                                                        </svg>
                                                        <div className="pie-center-label">
                                                            <div className="pie-center-number">{dashboardData.totalDoctors}</div>
                                                            <div className="pie-center-text">Doctors</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <div className="pie-legend">
                                                    {Object.entries(dashboardData.doctorSpecialties).map(([specialty, count], index) => {
                                                        const colors = ['#0F828C', '#78B9B5', '#17a2b8', '#28a745', '#ffc107', '#dc3545'];
                                                        const color = colors[index % colors.length];
                                                        const percentage = ((count / dashboardData.totalDoctors) * 100).toFixed(1);

                                                        return (
                                                            <div
                                                                key={specialty}
                                                                className="pie-legend-item enhanced-legend-item"
                                                                title={`${specialty}: ${count} doctors (${percentage}% of total)`}
                                                                onMouseEnter={(e) => {
                                                                    e.target.style.backgroundColor = 'rgba(15, 130, 140, 0.1)';
                                                                    e.target.style.transform = 'translateX(8px) scale(1.02)';
                                                                    e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                                                                }}
                                                                onMouseLeave={(e) => {
                                                                    e.target.style.backgroundColor = 'transparent';
                                                                    e.target.style.transform = 'translateX(0) scale(1)';
                                                                    e.target.style.boxShadow = 'none';
                                                                }}
                                                            >
                                                                <div
                                                                    className="pie-legend-color enhanced-legend-color"
                                                                    style={{ backgroundColor: color }}
                                                                ></div>
                                                                <div className="pie-legend-text">{specialty}</div>
                                                                <div className="pie-legend-value">{count} ({percentage}%)</div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center text-muted py-4">
                                            <i className="fas fa-chart-pie fa-3x mb-3 opacity-25"></i>
                                            <p>No specialty data available</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Monthly Appointments Chart */}
                        <div className="col-lg-6">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-header bg-white border-0 pb-0">
                                    <h5 className="card-title mb-0" style={{ color: '#0F828C' }}>
                                        <i className="fas fa-chart-line me-2"></i>
                                        Monthly Appointments Trend
                                    </h5>
                                </div>
                                <div className="card-body">
                                    {dashboardData.monthlyStats.length > 0 ? (
                                        <div className="monthly-chart">
                                            <div className="d-flex align-items-end justify-content-between" style={{ height: '200px' }}>
                                                {dashboardData.monthlyStats.map((month, index) => {
                                                    const maxAppointments = Math.max(...dashboardData.monthlyStats.map(m => m.appointments));
                                                    const height = maxAppointments > 0 ? (month.appointments / maxAppointments) * 160 : 0;

                                                    return (
                                                        <div key={month.month} className="text-center flex-fill">
                                                            <div
                                                                className="bg-primary rounded-top mb-2 mx-1 d-flex align-items-end justify-content-center text-white small fw-bold monthly-chart-bar"
                                                                style={{
                                                                    height: `${height}px`,
                                                                    backgroundColor: '#78B9B5 !important',
                                                                    minHeight: '20px',
                                                                    transition: 'all 0.3s ease',
                                                                    cursor: 'pointer'
                                                                }}
                                                                title={`${month.month}: ${month.appointments} appointments`}
                                                                onMouseEnter={(e) => {
                                                                    e.target.style.backgroundColor = '#0F828C';
                                                                    e.target.style.transform = 'scale(1.05)';
                                                                }}
                                                                onMouseLeave={(e) => {
                                                                    e.target.style.backgroundColor = '#78B9B5';
                                                                    e.target.style.transform = 'scale(1)';
                                                                }}
                                                            >
                                                                {month.appointments > 0 && month.appointments}
                                                            </div>
                                                            <div className="small text-muted">{month.month}</div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center text-muted py-4">
                                            <i className="fas fa-chart-line fa-3x mb-3 opacity-25"></i>
                                            <p>No appointment data available</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity and Quick Actions */}
                    <div className="row g-4 mb-4">
                        {/* Recent Appointments */}
                        <div className="col-lg-8">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-header bg-white border-0 pb-0">
                                    <h5 className="card-title mb-0" style={{ color: '#0F828C' }}>
                                        <i className="fas fa-clock me-2"></i>
                                        Recent Appointments
                                    </h5>
                                </div>
                                <div className="card-body">
                                    {dashboardData.recentAppointments.length > 0 ? (
                                        <div className="table-responsive">
                                            <table className="table table-hover">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th>Patient</th>
                                                        <th>Doctor</th>
                                                        <th>Date</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {dashboardData.recentAppointments.map((appointment, index) => (
                                                        <tr key={index}>
                                                            <td>
                                                                <div className="d-flex align-items-center">
                                                                    <div className="rounded-circle bg-light p-2 me-2">
                                                                        <i className="fas fa-user-injured text-muted"></i>
                                                                    </div>
                                                                    <span className="fw-medium">{appointment.patientName || 'N/A'}</span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <div className="d-flex align-items-center">
                                                                    <div className="rounded-circle bg-light p-2 me-2">
                                                                        <i className="fas fa-user-doctor text-muted"></i>
                                                                    </div>
                                                                    <span className="fw-medium">{appointment.doctorName || 'N/A'}</span>
                                                                </div>
                                                            </td>
                                                            <td>{new Date(appointment.appointmentDate).toLocaleDateString()}</td>
                                                            <td>
                                                                <span className={`badge ${
                                                                    appointment.status === 'Completed' ? 'bg-success' :
                                                                    appointment.status === 'Cancelled' ? 'bg-danger' :
                                                                    'bg-primary'
                                                                }`}>
                                                                    {appointment.status || 'Scheduled'}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center text-muted py-4">
                                            <i className="fas fa-calendar-times fa-3x mb-3 opacity-25"></i>
                                            <p>No recent appointments found</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="col-lg-4">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-header bg-white border-0 pb-0">
                                    <h5 className="card-title mb-0" style={{ color: '#0F828C' }}>
                                        <i className="fas fa-bolt me-2"></i>
                                        Quick Actions
                                    </h5>
                                </div>
                                <div className="card-body">
                                    <div className="d-grid gap-3">
                                        <Link to="/addDoctor" className="btn btn-outline-primary btn-lg">
                                            <i className="fas fa-user-plus me-2"></i>
                                            Add New Doctor
                                        </Link>
                                        <Link to="/addPatient" className="btn btn-outline-success btn-lg">
                                            <i className="fas fa-user-plus me-2"></i>
                                            Add New Patient
                                        </Link>
                                        <Link to="/toAdminViewAppointments" className="btn btn-outline-info btn-lg">
                                            <i className="fas fa-calendar-check me-2"></i>
                                            View All Appointments
                                        </Link>
                                        <Link to="/feedback-management/admin" className="btn btn-outline-warning btn-lg">
                                            <i className="fas fa-comments me-2"></i>
                                            Manage Feedback
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* System Status */}
                    <div className="row g-4 mb-4">
                        <div className="col-12">
                            <div className="card border-0 shadow-sm">
                                <div className="card-header bg-white border-0 pb-0">
                                    <h5 className="card-title mb-0" style={{ color: '#0F828C' }}>
                                        <i className="fas fa-heartbeat me-2"></i>
                                        System Health Overview
                                    </h5>
                                </div>
                                <div className="card-body">
                                    <div className="row g-4">
                                        <div className="col-md-3">
                                            <div className="text-center">
                                                <div className="h2 mb-1" style={{ color: '#28a745' }}>
                                                    <i className="fas fa-check-circle"></i>
                                                </div>
                                                <div className="small text-muted">System Status</div>
                                                <div className="fw-bold text-success">Online</div>
                                            </div>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="text-center">
                                                <div className="h2 mb-1" style={{ color: '#0F828C' }}>
                                                    <i className="fas fa-database"></i>
                                                </div>
                                                <div className="small text-muted">Database</div>
                                                <div className="fw-bold" style={{ color: '#0F828C' }}>Connected</div>
                                            </div>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="text-center">
                                                <div className="h2 mb-1" style={{ color: '#78B9B5' }}>
                                                    <i className="fas fa-users"></i>
                                                </div>
                                                <div className="small text-muted">Active Users</div>
                                                <div className="fw-bold" style={{ color: '#78B9B5' }}>
                                                    {dashboardData.totalDoctors + dashboardData.totalPatients}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="text-center">
                                                <div className="h2 mb-1" style={{ color: '#17a2b8' }}>
                                                    <i className="fas fa-clock"></i>
                                                </div>
                                                <div className="small text-muted">Last Updated</div>
                                                <div className="fw-bold" style={{ color: '#17a2b8' }}>
                                                    {new Date().toLocaleTimeString()}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
