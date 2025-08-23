
/**
 * MediFlow HMS - Hospital Management System
 * Main Application Component
 *
 * This is the root component that handles all routing and global app configuration
 * for the MediFlow Hospital Management System.
 *
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './Components/Common/ErrorBoundary';
import LoadingSpinner from './Components/Common/LoadingSpinner';

// ===== LAZY LOADING FOR BETTER PERFORMANCE =====
// Main Pages
const HomePage = lazy(() => import('./Components/MainPage/MainPage'));
const Login = lazy(() => import('./Components/Login/Login'));
const Register = lazy(() => import('./Components/Register/Register'));
const ResetPassword = lazy(() => import('./Components/Login/ForgotPassword'));

// Dashboard Components
const AdminDashboard = lazy(() => import('./Components/AdminDashboard/AdminDashboard'));
const PatientDashboard = lazy(() => import('./Components/PatientDashboard/PatientDashboard'));
const DoctorDashboard = lazy(() => import('./Components/DoctorDashboard/DoctorDashboard'));

// Test Components
const ApiTest = lazy(() => import('./Components/ApiTest/ApiTest'));
const DoctorIdDebug = lazy(() => import('./Components/Debug/DoctorIdDebug'));

// Admin Dashboard Components
const Doctor = lazy(() => import('./Components/AdminDashboard/Doctors/Doctor'));
const AddDoctor = lazy(() => import('./Components/AdminDashboard/Doctors/AddDoctor'));
const UpdateDoctor = lazy(() => import('./Components/AdminDashboard/Doctors/UpdateDoctor'));
const Patient = lazy(() => import('./Components/AdminDashboard/Patient/Patient'));
const AddPatient = lazy(() => import('./Components/AdminDashboard/Patient/AddPatient'));
const UpdatePatient = lazy(() => import('./Components/AdminDashboard/Patient/UpdatePatient'));
const Appointment = lazy(() => import('./Components/AdminDashboard/Appointments/Appointment'));

// Patient Dashboard Components
const Doctors = lazy(() => import('./Components/PatientDashboard/ViewAllDoctors/ViewAllDoctors'));
const BookAppointment = lazy(() => import('./Components/PatientDashboard/ViewAllDoctors/BookAppoinment/BookApppointment'));
const PAppointment = lazy(() => import('./Components/PatientDashboard/ViewAppoinments/ViewAppointments'));
const MedicalRecords = lazy(() => import('./Components/PatientDashboard/ViewMedicalRecords/ViewMedicalRecords'));
const ViewPrescriptionDetails = lazy(() => import('./Components/PatientDashboard/ViewMedicalRecords/ViewPrescription'));
const PrescriptionInbox = lazy(() => import('./Components/PatientDashboard/PrescriptionInbox/PrescriptionInbox'));

// Universal Notification Center
const NotificationCenterPage = lazy(() => import('./Components/Common/NotificationCenter/NotificationCenterPage'));

// Universal Feedback System
const FeedbackPage = lazy(() => import('./Components/Common/Feedback/FeedbackPage'));

// Doctor Dashboard Components
const DAppointment = lazy(() => import('./Components/DoctorDashboard/ViewDoctorAppointments/ViewDoctorAppointments'));
const GenerateMedicalRecords = lazy(() => import('./Components/DoctorDashboard/ViewDoctorAppointments/WriteMedicalRecords/WriteMedicalRecords'));
const CreatePrescription = lazy(() => import('./Components/DoctorDashboard/Prescription/CreatePrescription'));
const UpdatePrescriptions = lazy(() => import('./Components/DoctorDashboard/Prescription/UpdatePrescription'));
const PrescriptionManagement = lazy(() => import('./Components/DoctorDashboard/Prescription/PrescriptionManagement'));
const MedicalRecordByAppointment = lazy(() => import('./Components/DoctorDashboard/MedicalRecords/MedicalRecordsByAppointmentId'));




/**
 * Main App Component with Error Boundaries and Lazy Loading
 *
 * Features:
 * - Error boundaries for graceful error handling
 * - Lazy loading for better performance
 * - Loading states for better UX
 * - Organized route structure
 * - SEO-friendly routing
 */
function App() {
    return (
        <ErrorBoundary>
            <Router>
                <Suspense fallback={<LoadingSpinner />}>
                    <Routes>
                        {/* ===== PUBLIC ROUTES ===== */}
                        <Route path="/" element={<HomePage />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/forgot_password" element={<ResetPassword />} />

                        {/* ===== DASHBOARD ROUTES ===== */}
                        <Route path="/admin-dashboard" element={<AdminDashboard />} />
                        <Route path="/doctor-dashboard/:doctorId" element={<DoctorDashboard />} />
                        <Route path="/patient-dashboard/:patientId" element={<PatientDashboard />} />

                        {/* ===== TEST ROUTES ===== */}
                        <Route path="/api-test" element={<ApiTest />} />
                        <Route path="/doctor-debug" element={<DoctorIdDebug />} />

                        {/* ===== PATIENT DASHBOARD ROUTES ===== */}
                        <Route path="/doctors/:patientId" element={<Doctors />} />
                        <Route path="/appointments/:patientId" element={<PAppointment />} />
                        <Route path="/medical-history/:patientId" element={<MedicalRecords />} />
                        <Route path="/prescription-inbox/:patientId" element={<PrescriptionInbox />} />
                        <Route path="/notification-center/:patientId" element={<NotificationCenterPage userRole="Patient" />} />
                        <Route path="/feedback/:patientId" element={<FeedbackPage userRole="Patient" />} />
                        <Route path="/book-appointment/:patientId/:doctorId" element={<BookAppointment />} />
                        <Route path="/medical-history/:patientId/view-record/:recordId" element={<ViewPrescriptionDetails />} />

                        {/* ===== ADMIN DASHBOARD ROUTES ===== */}
                        {/* Doctor Management */}
                        <Route path="/toDoctors" element={<Doctor />} />
                        <Route path="/addDoctor" element={<AddDoctor />} />
                        <Route path="/updateDoctor/:doctorId" element={<UpdateDoctor />} />

                        {/* Patient Management */}
                        <Route path="/toPatientInfoAdmin" element={<Patient />} />
                        <Route path="/addPatient" element={<AddPatient />} />
                        <Route path="/updatePatient/:patientId" element={<UpdatePatient />} />

                        {/* Appointment Management */}
                        <Route path="/toAdminViewAppointments" element={<Appointment />} />

                        {/* Admin Notification Center */}
                        <Route path="/notification-center/admin" element={<NotificationCenterPage userRole="Admin" />} />

                        {/* Admin Feedback Management */}
                        <Route path="/feedback/admin" element={<FeedbackPage userRole="Admin" />} />
                        <Route path="/feedback-management/admin" element={<FeedbackPage userRole="Admin" isAdminManagement={true} />} />

                        {/* ===== DOCTOR DASHBOARD ROUTES ===== */}
                        <Route path="/doctorappointment/:doctorId" element={<DAppointment />} />
                        <Route path="/doctorappointment/:doctorId/generate-medical-record/:appointmentId" element={<GenerateMedicalRecords />} />
                        <Route path="/medicalhistory/:doctorId/create-prescription/:recordId" element={<CreatePrescription />} />
                        <Route path="/medicalhistory/:doctorId/update-prescription/:recordId" element={<UpdatePrescriptions />} />
                        <Route path="/prescriptions/:doctorId" element={<PrescriptionManagement />} />
                        <Route path="/doctor-notification-center/:doctorId" element={<NotificationCenterPage userRole="Doctor" />} />
                        <Route path="/doctor-feedback/:doctorId" element={<FeedbackPage userRole="Doctor" />} />
                        <Route path="/medicalhistory/:doctorId" element={<MedicalRecordByAppointment />} />

                        {/* ===== 404 FALLBACK ROUTE ===== */}
                        <Route path="*" element={<HomePage />} />
                    </Routes>
                </Suspense>
            </Router>
        </ErrorBoundary>
    );
}

export default App;