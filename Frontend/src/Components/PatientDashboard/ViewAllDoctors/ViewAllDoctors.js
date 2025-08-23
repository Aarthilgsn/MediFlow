import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import PatientNavbar from '../../NavBar/navbar-patient';
import './ViewAllDoctors.css';
const token = sessionStorage.getItem('token');

const Doctors = () => {
    const { patientId } = useParams();
    const [doctors, setDoctors] = useState([]);
    const [filteredDoctors, setFilteredDoctors] = useState([]);
    const [specialityFilter, setSpecialityFilter] = useState('');
    const [allSpecialities, setAllSpecialities] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchDoctors();
    }, [patientId]);

    const fetchDoctors = async () => {
        try {
            const response = await axios.get("https://localhost:7283/ViewAllDoctors", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setDoctors(response.data);
            setFilteredDoctors(response.data); // Set the initial filtered doctors to all doctors
        } catch (error) {
            console.error('Error fetching patients:', error);
        }
    };

    const fetchAllSpecialities = async () => {
        try {
            const response = await axios.get("https://localhost:7283/GetAllSpecialities");
            setAllSpecialities(response.data);
        } catch (error) {
            console.error('Error fetching specialities:', error);
        }
    };

    const filterDoctors = () => {
        const filteredDoctors = doctors.filter(doctor => doctor.speciality.toLowerCase() === specialityFilter.toLowerCase());
        setFilteredDoctors(filteredDoctors);
    };

    const resetFilter = () => {
        setSpecialityFilter('');
        setFilteredDoctors(doctors);
    };

    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);
        if (query === '') {
            setFilteredDoctors(doctors);
        } else {
            const filtered = doctors.filter(doctor => doctor.doctorId.toString().includes(query) || doctor.doctorName.toLowerCase().includes(query));
            setFilteredDoctors(filtered);
        }
    };

    return (
        <div className="min-vh-100 d-flex flex-column bg-light">
            <PatientNavbar />

            {/* Main Content Section */}
            <div className="flex-grow-1 doctors-main-section">
                <div className="container py-5">
                    {/* Header Section */}
                    <div className="row mb-5">
                        <div className="col-12 text-center">
                            <div className="doctors-header-icon mb-3">
                                <i className="fas fa-user-doctor"></i>
                            </div>
                            <h1 className="display-4 fw-bold text-primary mb-3">Our Medical Experts</h1>
                            <p className="lead text-muted">Find and connect with qualified healthcare professionals</p>
                            <div className="header-divider mx-auto"></div>
                        </div>
                    </div>

                    {/* Filters Section */}
                    <div className="row mb-4">
                        <div className="col-12">
                            <div className="card border-0 shadow-sm filters-card">
                                <div className="card-body p-4">
                                    <div className="row g-3 align-items-end">
                                        {/* Search Input */}
                                        <div className="col-lg-4 col-md-6">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-search text-primary me-2"></i>
                                                Search Doctors
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control form-control-lg border-0 shadow-sm"
                                                placeholder="Search by Doctor ID or Name"
                                                value={searchQuery}
                                                onChange={handleSearch}
                                            />
                                        </div>

                                        {/* Speciality Filter */}
                                        <div className="col-lg-4 col-md-6">
                                            <label className="form-label fw-semibold text-dark">
                                                <i className="fas fa-stethoscope text-primary me-2"></i>
                                                Filter by Speciality
                                            </label>
                                            <select
                                                className="form-select form-select-lg border-0 shadow-sm"
                                                value={specialityFilter}
                                                onChange={(e) => setSpecialityFilter(e.target.value)}
                                            >
                                                <option value="">All Specialities</option>
                                                <option value="Allergist">Allergist</option>
                                                <option value="Anesthesiologist">Anesthesiologist</option>
                                                <option value="Cardiologist">Cardiologist</option>
                                                <option value="Dermatologist">Dermatologist</option>
                                                <option value="Endocrinologist">Endocrinologist</option>
                                                <option value="Gastroenterologist">Gastroenterologist</option>
                                                <option value="Hematologist">Hematologist</option>
                                                <option value="Infectious Disease Specialist">Infectious Disease Specialist</option>
                                                <option value="Neurologist">Neurologist</option>
                                                <option value="Obstetrician">Obstetrician</option>
                                                <option value="Oncologist">Oncologist</option>
                                                <option value="Ophthalmologist">Ophthalmologist</option>
                                                <option value="Orthopedic Surgeon">Orthopedic Surgeon</option>
                                                <option value="Otolaryngologist">Otolaryngologist</option>
                                                <option value="Pathologist">Pathologist</option>
                                                <option value="Pediatrician">Pediatrician</option>
                                                <option value="Plastic Surgeon">Plastic Surgeon</option>
                                                <option value="Psychiatrist">Psychiatrist</option>
                                                <option value="Radiologist">Radiologist</option>
                                                <option value="Surgeon">Surgeon</option>
                                                {allSpecialities.map(speciality => (
                                                    <option key={speciality.id} value={speciality.name}>
                                                        {speciality.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Filter Buttons */}
                                        <div className="col-lg-4 col-md-12">
                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-primary btn-lg rounded-pill px-4 flex-fill filter-btn"
                                                    onClick={filterDoctors}
                                                >
                                                    <i className="fas fa-filter me-2"></i>
                                                    Filter
                                                </button>
                                                <button
                                                    className="btn btn-outline-secondary btn-lg rounded-pill px-4 flex-fill reset-btn"
                                                    onClick={resetFilter}
                                                >
                                                    <i className="fas fa-undo me-2"></i>
                                                    Reset
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Doctors Grid */}
                    <div className="row">
                        {filteredDoctors.length > 0 ? (
                            filteredDoctors.map(doctor => (
                                <div key={doctor.doctorId} className="col-lg-4 col-md-6 mb-4">
                                    <div className="card border-0 shadow-sm doctor-card h-100">
                                        <div className="card-body p-4">
                                            {/* Doctor Avatar */}
                                            <div className="text-center mb-3">
                                                <div className="doctor-avatar mx-auto mb-3">
                                                    <i className="fas fa-user-md"></i>
                                                </div>
                                                <h5 className="card-title fw-bold text-primary mb-1">{doctor.doctorName}</h5>
                                                <p className="text-muted small mb-0">ID: {doctor.doctorId}</p>
                                            </div>

                                            {/* Doctor Details */}
                                            <div className="doctor-details">
                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-stethoscope text-primary me-2"></i>
                                                    <span className="fw-semibold">Speciality:</span>
                                                    <span className="ms-1">{doctor.speciality}</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-calendar-alt text-primary me-2"></i>
                                                    <span className="fw-semibold">Experience:</span>
                                                    <span className="ms-1">{doctor.experience} years</span>
                                                </div>

                                                <div className="detail-item mb-2">
                                                    <i className="fas fa-graduation-cap text-primary me-2"></i>
                                                    <span className="fw-semibold">Qualification:</span>
                                                    <span className="ms-1">{doctor.qualification}</span>
                                                </div>

                                                <div className="detail-item mb-3">
                                                    <i className="fas fa-briefcase text-primary me-2"></i>
                                                    <span className="fw-semibold">Designation:</span>
                                                    <span className="ms-1">{doctor.designation}</span>
                                                </div>
                                            </div>

                                            {/* Book Appointment Button */}
                                            <div className="text-center mt-auto">
                                                <Link
                                                    to={`/book-appointment/${patientId}/${doctor.doctorId}`}
                                                    className="btn btn-primary btn-lg rounded-pill px-4 book-appointment-btn w-100"
                                                >
                                                    <i className="fas fa-calendar-plus me-2"></i>
                                                    Book Appointment
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-12">
                                <div className="text-center py-5">
                                    <div className="no-doctors-icon mb-3">
                                        <i className="fas fa-user-md-slash"></i>
                                    </div>
                                    <h4 className="text-muted">No Doctors Found</h4>
                                    <p className="text-muted">Try adjusting your search criteria or filters</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Doctors;
