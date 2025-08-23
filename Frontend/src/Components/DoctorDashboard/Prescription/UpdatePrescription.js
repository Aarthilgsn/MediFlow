import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import './UpdatePrescription.css';
import Navbar from '../../NavBar/navbar-doctor';

const token = sessionStorage.getItem('token');

const UpdatePrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const { recordId, doctorId } = useParams();
  const [showAlert, setShowAlert] = useState(false);

  // State for inline messages and loading
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittingIndex, setSubmittingIndex] = useState(null);


  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {

    try {
      const response = await axios.get(`https://localhost:7283/ViewPrescriptionByRecordId?recordId=${recordId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setPrescriptions(response.data.map(prescription => ({ ...prescription })));
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
    }

  };

  const handleInputChange = useCallback((e, index, field) => {
    const updatedPrescriptions = [...prescriptions];
    updatedPrescriptions[index][field] = e.target.value;
    setPrescriptions(updatedPrescriptions);
  }, [prescriptions]);

  const clearMessages = () => {
    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleUpdate = async (index) => {
    // Clear previous messages and set loading state
    clearMessages();
    setSubmittingIndex(index);

    try {
      const updatedPrescription = prescriptions[index];
      const response = await axios.put(`https://localhost:7283/UpdatewholePrescription`, updatedPrescription, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 200) {
        setSuccessMessage(`Prescription #${index + 1} updated successfully!`);
        setSubmittingIndex(null);
        fetchPrescriptions();

        // Clear success message after 3 seconds
        setTimeout(() => {
          setSuccessMessage("");
        }, 3000);
      } else {
        console.error('Error updating prescription:', response);
        setSubmittingIndex(null);
        setErrorMessage('Failed to update prescription. Please try again.');
      }
    } catch (error) {
      console.error('Error updating prescription:', error.response?.data || error.message);
      setSubmittingIndex(null);
      setErrorMessage(
        error.response?.data?.message ||
        'Failed to update prescription. Please check all fields and try again.'
      );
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
                  <i className="fas fa-edit"></i>
                </div>
                <h1 className="display-5 fw-bold text-gradient mb-3">
                  Update Prescriptions
                </h1>
                <p className="lead text-muted mb-0">
                  Modify existing prescriptions for Record ID: {recordId}
                </p>
                <div className="page-divider mx-auto mt-3"></div>
              </div>

              {/* Alert */}
              <div className="alert alert-info alert-dismissible fade show mb-4" role="alert">
                <i className="fas fa-info-circle me-2"></i>
                <strong>Note:</strong> All fields are editable. Make sure to save your changes.
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAlert(false)}
                ></button>
              </div>

              {/* Success Message */}
              {successMessage && (
                <div className="alert border-0 rounded-3 mb-4"
                     style={{
                         background: 'linear-gradient(135deg, rgba(40, 167, 69, 0.1) 0%, rgba(40, 167, 69, 0.05) 100%)',
                         borderLeft: '4px solid #28a745'
                     }}>
                    <div className="d-flex align-items-center">
                        <div className="me-3">
                            <div className="d-flex align-items-center justify-content-center rounded-circle"
                                 style={{
                                     width: '50px',
                                     height: '50px',
                                     background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)'
                                 }}>
                                <i className="fas fa-check-circle text-white fs-4"></i>
                            </div>
                        </div>
                        <div className="flex-grow-1">
                            <h6 className="alert-heading mb-1 fw-bold text-success">
                                <i className="fas fa-edit me-2"></i>
                                Success!
                            </h6>
                            <p className="mb-0 text-success">{successMessage}</p>
                        </div>
                    </div>
                </div>
              )}

              {/* Error Message */}
              {errorMessage && (
                <div className="alert border-0 rounded-3 mb-4"
                     style={{
                         background: 'linear-gradient(135deg, rgba(220, 53, 69, 0.1) 0%, rgba(220, 53, 69, 0.05) 100%)',
                         borderLeft: '4px solid #dc3545'
                     }}>
                    <div className="d-flex align-items-center">
                        <div className="me-3">
                            <div className="d-flex align-items-center justify-content-center rounded-circle"
                                 style={{
                                     width: '50px',
                                     height: '50px',
                                     background: 'linear-gradient(135deg, #dc3545 0%, #e74c3c 100%)'
                                 }}>
                                <i className="fas fa-exclamation-triangle text-white fs-4"></i>
                            </div>
                        </div>
                        <div className="flex-grow-1">
                            <h6 className="alert-heading mb-1 fw-bold text-danger">
                                <i className="fas fa-times-circle me-2"></i>
                                Error!
                            </h6>
                            <p className="mb-0 text-danger">{errorMessage}</p>
                        </div>
                    </div>
                </div>
              )}

              {/* Prescriptions Grid */}
              <div className="row g-4">
                {prescriptions.length > 0 ? (
                  prescriptions.map((prescription, index) => (
                    <div key={index} className="col-lg-6 col-xl-4">
                      <div className="prescription-update-card h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                          <div className="d-flex align-items-center">
                            <div className="prescription-id-badge">
                              Prescription #{prescription.prescriptionId}
                            </div>
                          </div>
                          <div className="record-badge">
                            Record #{prescription.recordId}
                          </div>
                        </div>

                        <div className="card-body">
                          <form>
                            <div className="row g-3">

                              {/* Prescription ID (Read-only) */}
                              <div className="col-12">
                                <div className="form-floating">
                                  <input
                                    type="text"
                                    className="form-control"
                                    id={`prescriptionId-${index}`}
                                    value={prescription.prescriptionId}
                                    onChange={(e) => handleInputChange(e, index, 'prescriptionId')}
                                    readOnly
                                  />
                                  <label htmlFor={`prescriptionId-${index}`}>
                                    <i className="fas fa-hashtag text-muted me-2"></i>
                                    Prescription ID
                                  </label>
                                </div>
                              </div>

                              {/* Record ID (Read-only) */}
                              <div className="col-12">
                                <div className="form-floating">
                                  <input
                                    type="text"
                                    className="form-control"
                                    id={`recordId-${index}`}
                                    value={prescription.recordId}
                                    onChange={(e) => handleInputChange(e, index, 'recordId')}
                                    readOnly
                                  />
                                  <label htmlFor={`recordId-${index}`}>
                                    <i className="fas fa-file-medical text-muted me-2"></i>
                                    Record ID
                                  </label>
                                </div>
                              </div>

                              {/* Medicine */}
                              <div className="col-12">
                                <div className="form-floating">
                                  <input
                                    type="text"
                                    className="form-control"
                                    id={`medicine-${index}`}
                                    value={prescription.medicine}
                                    onChange={(e) => handleInputChange(e, index, 'medicine')}
                                    placeholder="Enter medicine name"
                                  />
                                  <label htmlFor={`medicine-${index}`}>
                                    <i className="fas fa-tablets text-primary me-2"></i>
                                    Medicine Name
                                  </label>
                                </div>
                              </div>

                              {/* Dosage */}
                              <div className="col-12">
                                <div className="form-floating">
                                  <input
                                    type="text"
                                    className="form-control"
                                    id={`dosage-${index}`}
                                    value={prescription.dosage}
                                    onChange={(e) => handleInputChange(e, index, 'dosage')}
                                    placeholder="Enter dosage"
                                  />
                                  <label htmlFor={`dosage-${index}`}>
                                    <i className="fas fa-balance-scale text-success me-2"></i>
                                    Dosage
                                  </label>
                                </div>
                              </div>

                              {/* Instructions */}
                              <div className="col-12">
                                <div className="form-floating">
                                  <textarea
                                    className="form-control"
                                    id={`instructions-${index}`}
                                    value={prescription.instructions}
                                    onChange={(e) => handleInputChange(e, index, 'instructions')}
                                    placeholder="Enter instructions"
                                    style={{height: '100px'}}
                                  ></textarea>
                                  <label htmlFor={`instructions-${index}`}>
                                    <i className="fas fa-clipboard-list text-info me-2"></i>
                                    Instructions
                                  </label>
                                </div>
                              </div>

                            </div>
                          </form>
                        </div>

                        <div className="card-footer bg-transparent text-center">
                          <button
                            className="btn btn-primary btn-lg rounded-pill px-4"
                            disabled={submittingIndex === index}
                            onClick={() => handleUpdate(index)}
                            style={{
                              background: submittingIndex === index
                                  ? 'linear-gradient(135deg, #6c757d 0%, #adb5bd 100%)'
                                  : 'linear-gradient(135deg, #0F828C 0%, #78B9B5 100%)',
                              border: 'none',
                              cursor: submittingIndex === index ? 'not-allowed' : 'pointer',
                              transition: 'all 0.3s ease'
                            }}
                          >
                            {submittingIndex === index ? (
                              <>
                                <div className="spinner-border spinner-border-sm me-2" role="status">
                                  <span className="visually-hidden">Loading...</span>
                                </div>
                                Updating...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-save me-2"></i>
                                Update Prescription
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-12">
                    <div className="no-prescriptions-card text-center py-5">
                      <div className="no-prescriptions-icon mb-3">
                        <i className="fas fa-prescription-bottle"></i>
                      </div>
                      <h4 className="text-muted mb-2">No Prescriptions Found</h4>
                      <p className="text-muted mb-0">
                        No prescriptions available for Record ID: {recordId}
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

export default UpdatePrescriptions;
