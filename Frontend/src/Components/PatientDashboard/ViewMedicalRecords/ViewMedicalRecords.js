// JavaScript source code
import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import './MedicalRecord.css'; // Make sure to create a corresponding CSS file
import PatientNavbar from '../../NavBar/navbar-patient';
const token = sessionStorage.getItem('token');

const MedicalRecords = () => {
    const [medicalRecords, setMedicalRecords] = useState([]);
    const { patientId } = useParams();
    useEffect(() => {
        fetchMedicalRecords();
    }, [ patientId]);

    const fetchMedicalRecords = async () => {
        try {
            const response = await axios.get(`https://localhost:7283/ViewAllMedicalRecordsByPatientId?Id=${patientId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const recordsData = response.data;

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

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <PatientNavbar />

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
                                    My Medical Records
                                </h1>
                                <p className="lead text-muted mb-0">
                                    View your complete medical history and treatment records
                                </p>
                                <div className="page-divider mx-auto mt-3"></div>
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

                                                <div className="card-footer bg-transparent text-center">
                                                    <Link
                                                        to={`/medical-history/${patientId}/view-record/${record.recordId}`}
                                                        className="btn btn-primary btn-lg rounded-pill px-4"
                                                    >
                                                        <i className="fas fa-prescription-bottle me-2"></i>
                                                        View Prescription Details
                                                    </Link>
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
                                                You don't have any medical records yet. Visit a doctor to create your first medical record.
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

export default MedicalRecords;
