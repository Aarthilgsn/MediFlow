import React, { useState, useEffect } from 'react';
import { Link} from 'react-router-dom';
import './navbar.css';
import LogoutModal from '../Common/LogoutModal';

const Navbar = () => {
  const [showLinks, setShowLinks] = useState(false);
  const user = sessionStorage.getItem("user");
  const [isDashboard, setIsDashboard] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const username = sessionStorage.getItem("username");


  useEffect(() => {
    const currentPath = window.location.pathname;
    setIsDashboard(
      currentPath === '/admin-dashboard' ||
      currentPath.startsWith('/doctor-dashboard') ||
      currentPath.startsWith('/patient-dashboard')
    );
  }, [user]);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false);
    // The modal will handle session clearing and redirect
  };

  const handleLogoutCancel = () => {
    setShowLogoutModal(false);
  };
  const toggleNavbar = () => {
    setShowLinks(!showLinks);
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-gradient shadow-lg fixed-top">
      <div className="container-fluid px-4">
        <Link className="navbar-brand fw-bold fs-3" to="/admin-dashboard">
          <i className="fas fa-user-md navbar-doctor-icon"></i>
          <span className="navbar-brand-text">MediFlow</span>
        </Link>

        {isDashboard ? (
          <div className="navbar-nav ms-auto">
            <button
              className="btn btn-outline-light rounded-pill px-4 logout-btn"
              onClick={handleLogout}
            >
              <i className="fas fa-sign-out-alt me-2"></i>
              <strong>Logout</strong>
            </button>
          </div>
        ) : (
          <>
            <button
              className="navbar-toggler border-0"
              type="button"
              onClick={toggleNavbar}
              aria-controls="navbarNav"
              aria-expanded={showLinks}
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div className={`collapse navbar-collapse ${showLinks ? 'show' : ''}`} id="navbarNav">
              <div className="navbar-nav ms-auto">
                <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to="/toDoctors">
                  <i className="fas fa-user-doctor me-2"></i>
                  Doctors
                </Link>
                <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to="/toAdminViewAppointments">
                  <i className="fas fa-calendar-check me-2"></i>
                  Appointments
                </Link>
                <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to="/toPatientInfoAdmin">
                  <i className="fas fa-users me-2"></i>
                  Patients
                </Link>

                {/* Manage Feedback Link */}
                <Link className="nav-link px-3 py-2 rounded-pill nav-hover text-white" to="/feedback-management/admin">
                  <i className="fas fa-comments me-2"></i>
                  Manage Feedback
                </Link>

                <button
                  className="btn btn-outline-light rounded-pill px-4 ms-2 logout-btn"
                  onClick={handleLogout}
                >
                  <i className="fas fa-sign-out-alt me-2"></i>
                  <strong>Logout</strong>
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Logout Confirmation Modal */}
      <LogoutModal
        isOpen={showLogoutModal}
        onConfirm={handleLogoutConfirm}
        onCancel={handleLogoutCancel}
        username={username}
      />
    </nav>
  );
};

export default Navbar;
