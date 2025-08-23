import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import PatientNavbar from '../../NavBar/navbar-patient';
import './MedicalRecord.css';
const token = sessionStorage.getItem('token');

const ViewPrescriptionDetails = () => {
    const { recordId } = useParams();
    const [prescriptions, setPrescriptions] = useState([]);

    useEffect(() => {
        fetchPrescriptionDetails(recordId);
    }, [recordId]);

    const fetchPrescriptionDetails = async (recordId) => {
        try {
            const response = await axios.get(`https://localhost:7283/ViewPrescriptionByRecordId?recordId=${recordId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setPrescriptions(response.data);
        } catch (error) {
            console.error('Error fetching prescription details:', error);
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
                                    <i className="fas fa-prescription-bottle"></i>
                                </div>
                                <h1 className="display-5 fw-bold text-gradient mb-3">
                                    Prescription Details
                                </h1>
                                <p className="lead text-muted mb-0">
                                    View detailed prescription information for this medical record
                                </p>
                                <div className="page-divider mx-auto mt-3"></div>
                            </div>

                            {/* Prescriptions Grid */}
                            <div className="row g-4">
                                {prescriptions.length > 0 ? (
                                    prescriptions.map(prescription => (
                                        <div key={prescription.prescriptionId} className="col-lg-6 col-xl-4">
                                            <div className="medical-record-card h-100">
                                                <div className="card-header d-flex justify-content-between align-items-center">
                                                    <div className="d-flex align-items-center">
                                                        <div className="record-id-badge">
                                                            Prescription #{prescription.prescriptionId}
                                                        </div>
                                                    </div>
                                                    <div className="appointment-badge">
                                                        Record #{prescription.recordId}
                                                    </div>
                                                </div>

                                                <div className="card-body">
                                                    <div className="prescription-details">
                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-pills text-primary me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Medicine</h6>
                                                                    <p className="text-muted small mb-0 fw-semibold">{prescription.medicine}</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-weight text-success me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Dosage</h6>
                                                                    <p className="text-muted small mb-0">{prescription.dosage}</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="detail-section mb-3">
                                                            <div className="d-flex align-items-start">
                                                                <i className="fas fa-clipboard-list text-warning me-2 mt-1"></i>
                                                                <div className="flex-grow-1">
                                                                    <h6 className="mb-1 fw-medium">Instructions</h6>
                                                                    <p className="text-muted small mb-0">{prescription.instructions}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-12">
                                        <div className="no-records-card text-center py-5">
                                            <div className="no-records-icon mb-3">
                                                <i className="fas fa-prescription-bottle"></i>
                                            </div>
                                            <h4 className="text-muted mb-2">No Prescriptions Found</h4>
                                            <p className="text-muted mb-0">
                                                No prescription details are available for this medical record.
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

export default ViewPrescriptionDetails;
