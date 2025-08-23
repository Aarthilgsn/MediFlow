import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import './MedicalRecordsByAppointmentId.css';
import Navbar from '../../NavBar/navbar-doctor';
const token = sessionStorage.getItem('token');


const Patient = () => {
    const [medicalRecords, setMedicalRecords] = useState([]);
    const [selectedAppointmentId, setSelectedAppointmentId] = useState('');
    const {doctorId} = useParams();
    useEffect(() => {
        fetchAllMedicalRecords();
    }, []);

    const fetchAllMedicalRecords = async () => {
        try {
            console.log('Fetching medical records for doctor:', doctorId);

            // First, get all appointments for this doctor
            const appointmentsResponse = await axios.get(`https://localhost:7283/ViewAppointmentsByDoctorId?doctorId=${doctorId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const doctorAppointments = appointmentsResponse.data;
            console.log('Found appointments for doctor:', doctorAppointments.length);

            if (!doctorAppointments || doctorAppointments.length === 0) {
                console.log('No appointments found for doctor:', doctorId);
                setMedicalRecords([]);
                return;
            }

            // Get appointment IDs for this doctor
            const appointmentIds = doctorAppointments.map(apt => apt.appointmentId);
            console.log('Appointment IDs for doctor:', appointmentIds);

            // Get all medical records
            const response = await axios.get("https://localhost:7283/ViewAllMedicalRecords", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const allRecords = response.data;
            console.log('Total medical records in system:', allRecords.length);

            // Filter records to only include those for this doctor's appointments
            const recordsData = allRecords.filter(record =>
                appointmentIds.includes(record.appointmentId)
            );
            console.log('Filtered medical records for doctor:', recordsData.length);

            // Fetch additional details for each medical record
            const recordsWithDetails = await Promise.all(
                recordsData.map(async (record) => {
                    // Fetch appointment details
                    const appointmentResponse = await axios.get(`https://localhost:7283/ViewAppointmentByAppointmentId?id=${record.appointmentId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const appointmentData = appointmentResponse.data;

                    // Fetch patient details
                    const patientResponse = await axios.get(`https://localhost:7283/ViewPatientById?id=${appointmentData.patientId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const patientData = patientResponse.data;

                    // Fetch doctor details
                    const doctorResponse = await axios.get(`https://localhost:7283/ViewDoctorById?id=${appointmentData.doctorId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    const doctorData = doctorResponse.data;

                    return {
                        ...record,
                        patientName: patientData.patientName,
                        doctorName: doctorData.doctorName,
                    };
                })
            );

            setMedicalRecords(recordsWithDetails);
        } catch (error) {
            console.error('Error fetching medical records:', error);
        }
    };

    const fetchMedicalRecordsByAppointmentId = async () => {
        try {
            const response = await axios.get(`https://localhost:7283/ViewMedicalRecordByAppointmentId?Id=${selectedAppointmentId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setMedicalRecords(response.data);
        } catch (error) {
            console.error('Error fetching medical records:', error);
        }
    };

    const handleFetchMedicalRecords = () => {
        if (selectedAppointmentId.trim() !== '') {
            fetchMedicalRecordsByAppointmentId(); // Call fetchMedicalRecordsByAppointmentId if an ID is entered
        } else {
            fetchAllMedicalRecords(); // Otherwise, fetch all medical records
        }
    };

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <Navbar />

            {/* Main Content */}
            <main className="flex-grow-1 pt-5">
                <div className="container py-5">
                    <div className="row">
                        <div className="col-12">

                            {/* Page Header */}
                            <div className="text-center mb-5">
                                <div className="page-icon mx-auto mb-4">
                                    <i className="fas fa-file-medical"></i>
                                </div>
                                <h1 className="display-5 fw-bold text-gradient mb-3">
                                    Medical Records
                                </h1>
                                <p className="lead text-muted mb-0">
                                    Manage patient medical records and prescriptions
                                </p>
                                <div className="page-divider mx-auto mt-3"></div>
                            </div>

                            {/* Search Section */}
                            <div className="row mb-4">
                                <div className="col-lg-8 mx-auto">
                                    <div className="search-card">
                                        <div className="d-flex align-items-center mb-3">
                                            <i className="fas fa-search text-primary me-2"></i>
                                            <h5 className="mb-0 fw-medium">Search Medical Records</h5>
                                        </div>
                                        <div className="input-group">
                                            <span className="input-group-text bg-white border-end-0">
                                                <i className="fas fa-hashtag text-muted"></i>
                                            </span>
                                            <input
                                                type="number"
                                                className="form-control border-start-0"
                                                value={selectedAppointmentId}
                                                onChange={(e) => setSelectedAppointmentId(e.target.value)}
                                                placeholder="Enter Appointment ID to filter records..."
                                            />
                                            <button
                                                className="btn btn-primary px-4"
                                                onClick={handleFetchMedicalRecords}
                                            >
                                                <i className="fas fa-search me-2"></i>
                                                Get Records
                                            </button>
                                        </div>
                                        <small className="text-muted mt-2 d-block">
                                            Leave empty to view all medical records
                                        </small>
                                    </div>
                                </div>
                            </div>

                            {/* Medical Records Grid */}
                            <div className="row g-4">
                                {medicalRecords.length > 0 ? (
                                    medicalRecords.map(record => (
                                        <div key={record.recordId} className="col-lg-6 col-xl-4">
                                            <div className="medical-record-card h-100">
                                                <div className="card-header d-flex justify-content-between align-items-center">
                                                    <div className="d-flex align-items-center">
                                                        <div className="record-id-badge">
                                                            Record #{record.recordId}
                                                        </div>
                                                    </div>
                                                    <div className="appointment-badge">
                                                        Apt #{record.appointmentId}
                                                    </div>
                                                </div>

                                                <div className="card-body">
                                                    <div className="patient-doctor-info mb-3">
                                                        <div className="d-flex align-items-center mb-2">
                                                            <i className="fas fa-user text-primary me-2"></i>
                                                            <h5 className="mb-0 fw-semibold">{record.patientName}</h5>
                                                        </div>
                                                        <div className="d-flex align-items-center text-muted mb-3">
                                                            <i className="fas fa-user-md text-success me-2"></i>
                                                            <small>Dr. {record.doctorName}</small>
                                                        </div>
                                                    </div>

                                                    <div className="medical-details">
                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-stethoscope text-danger me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Current Symptoms</h6>
                                                                    <p className="text-muted small mb-0">{record.currentSymptoms}</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-search text-info me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Physical Examination</h6>
                                                                    <p className="text-muted small mb-0">{record.physicalExamination}</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-clipboard-list text-success me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Treatment Plan</h6>
                                                                    <p className="text-muted small mb-0">{record.treatmentPlan}</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-vial text-warning me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Recommended Tests</h6>
                                                                    <p className="text-muted small mb-0">{record.recommendedTests}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="card-footer bg-transparent">
                                                    <div className="d-flex gap-2">
                                                        <Link
                                                            to={`/medicalhistory/${doctorId}/create-prescription/${record.recordId}`}
                                                            className="btn btn-primary btn-sm rounded-pill flex-fill"
                                                        >
                                                            <i className="fas fa-plus me-1"></i>
                                                            Create Prescription
                                                        </Link>
                                                        <Link
                                                            to={`/medicalhistory/${doctorId}/update-prescription/${record.recordId}`}
                                                            className="btn btn-outline-warning btn-sm rounded-pill flex-fill"
                                                        >
                                                            <i className="fas fa-edit me-1"></i>
                                                            Update
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-12">
                                        <div className="no-records-card text-center py-5">
                                            <div className="no-records-icon mb-3">
                                                <i className="fas fa-file-medical"></i>
                                            </div>
                                            <h4 className="text-muted mb-2">No Medical Records Found</h4>
                                            <p className="text-muted mb-0">
                                                {selectedAppointmentId ? 'No records found for the specified appointment ID' : 'No medical records available'}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Patient;
