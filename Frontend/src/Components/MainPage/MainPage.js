import React from 'react';
import { Link } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import './MainPage.css';

const HomePage = () => {
    return (
        <div className="min-vh-100 d-flex flex-column">
            {/* Modern Navbar */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-gradient shadow-lg fixed-top">
                <div className="container-fluid px-4">
                    <Link className="navbar-brand fw-bold fs-3" to="/">
                        <i className="fas fa-user-md navbar-doctor-icon"></i>
                        <span className="navbar-brand-text">MediFlow</span>
                    </Link>

                    <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"
                        aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="navbarNav">
                        <ul className="navbar-nav ms-auto">
                            <li className="nav-item mx-1">
                                <a className="nav-link px-3 py-2 rounded-pill nav-hover" href="#home">Home</a>
                            </li>
                            <li className="nav-item mx-1">
                                <a className="nav-link px-3 py-2 rounded-pill nav-hover" href="#about">About</a>
                            </li>
                            <li className="nav-item mx-1">
                                <a className="nav-link px-3 py-2 rounded-pill nav-hover" href="#services">Services</a>
                            </li>
                            <li className="nav-item mx-1">
                                <a className="nav-link px-3 py-2 rounded-pill nav-hover" href="#team">Team</a>
                            </li>
                            <li className="nav-item mx-1">
                                <Link className="nav-link px-3 py-2 rounded-pill nav-hover" to='/register'>Register</Link>
                            </li>
                            <li className="nav-item mx-1">
                                <Link className="btn btn-outline-light px-4 py-2 rounded-pill btn-hover" to='/login'>Login</Link>
                            </li>
                            <li className="nav-item mx-1">
                                <a className="nav-link px-3 py-2 rounded-pill nav-hover" href="#contact">Contact</a>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section id="home" className="hero-section d-flex align-items-center min-vh-100 position-relative overflow-hidden">
                <div className="hero-bg-pattern"></div>
                <div className="container pt-5">
                    <div className="row align-items-center min-vh-100">
                        <div className="col-lg-6 col-md-8 mx-auto text-center text-lg-start">
                            <div className="hero-content">
                                <span className="badge bg-primary-soft text-primary px-3 py-2 rounded-pill mb-3 fs-6">
                                    <i className="fas fa-star me-2"></i>
                                    Healthcare Excellence
                                </span>
                                <h1 className="display-3 fw-bold text-dark mb-4 hero-title">
                                    Welcome to
                                    <span className="text-gradient d-block">MediFlow</span>
                                </h1>
                                <p className="lead text-muted mb-4 fs-5">
                                    Pioneering compassionate healthcare where patient well-being takes center stage.
                                    Experience seamless appointment scheduling and world-class medical services.
                                </p>
                                <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center justify-content-lg-start">
                                    <Link to="/register" className="btn btn-primary btn-lg px-4 py-3 rounded-pill shadow-lg btn-hover">
                                        <i className="fas fa-user-plus me-2"></i>
                                        Get Started
                                    </Link>
                                    <a href="#services" className="btn btn-outline-primary btn-lg px-4 py-3 rounded-pill btn-hover">
                                        <i className="fas fa-info-circle me-2"></i>
                                        Learn More
                                    </a>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6 d-none d-lg-block">
                            <div className="hero-illustration">
                                <div className="floating-card card-1">
                                    <i className="fas fa-heartbeat text-primary"></i>
                                    <span>Health Monitoring</span>
                                </div>
                                <div className="floating-card card-2">
                                    <i className="fas fa-calendar-check text-success"></i>
                                    <span>Easy Booking</span>
                                </div>
                                <div className="floating-card card-3">
                                    <i className="fas fa-user-md text-info"></i>
                                    <span>Expert Doctors</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Feature Cards */}
            <section className="py-5 bg-light">
                <div className="container">
                    <div className="row g-4">
                        {[
                            {
                                title: "Easy Appointment",
                                desc: "Schedule appointments effortlessly with our intuitive booking system designed for your convenience.",
                                icon: "fas fa-calendar-plus",
                                color: "primary"
                            },
                            {
                                title: "Emergency Service",
                                desc: "24/7 emergency care ready to respond when you need us most during critical situations.",
                                icon: "fas fa-ambulance",
                                color: "danger"
                            },
                            {
                                title: "Expert Care",
                                desc: "Access to qualified healthcare professionals committed to providing exceptional medical care.",
                                icon: "fas fa-stethoscope",
                                color: "success"
                            }
                        ].map((item, idx) => (
                            <div className="col-lg-4 col-md-6" key={idx}>
                                <div className="card border-0 shadow-sm h-100 feature-card">
                                    <div className="card-body text-center p-4">
                                        <div className={`feature-icon bg-${item.color}-soft text-${item.color} mb-3`}>
                                            <i className={item.icon}></i>
                                        </div>
                                        <h4 className="fw-bold text-dark mb-3">{item.title}</h4>
                                        <p className="text-muted mb-0">{item.desc}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section id="about" className="py-5 bg-white">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-6 mb-5 mb-lg-0">
                            <div className="about-visual position-relative">
                                <div className="about-card main-card">
                                    <div className="card border-0 shadow-lg">
                                        <div className="card-body p-4 text-center">
                                            <i className="fas fa-hospital text-primary fs-1 mb-3"></i>
                                            <h5 className="fw-bold">Modern Facilities</h5>
                                            <p className="text-muted mb-0">State-of-the-art medical equipment</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="about-card floating-1">
                                    <div className="card border-0 shadow">
                                        <div className="card-body p-3 text-center">
                                            <i className="fas fa-shield-alt text-success fs-4"></i>
                                            <small className="d-block fw-bold">Trusted Care</small>
                                        </div>
                                    </div>
                                </div>
                                <div className="about-card floating-2">
                                    <div className="card border-0 shadow">
                                        <div className="card-body p-3 text-center">
                                            <i className="fas fa-clock text-info fs-4"></i>
                                            <small className="d-block fw-bold">24/7 Support</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <div className="about-content">
                                <span className="badge bg-primary-soft text-primary px-3 py-2 rounded-pill mb-3">
                                    About MediFlow
                                </span>
                                <h2 className="display-5 fw-bold text-dark mb-4">
                                    Welcome to Our
                                    <span className="text-primary"> Healthcare Family</span>
                                </h2>
                                <p className="lead text-muted mb-4">
                                    MediFlow stands as a beacon of health and healing in our community. We embrace a
                                    patient-centric approach, providing compassionate care and innovative medical solutions
                                    that put your well-being first.
                                </p>
                                <div className="row g-4 mt-4">
                                    {[
                                        { num: "2,500+", text: "Happy Patients", icon: "fas fa-users", color: "primary" },
                                        { num: "150+", text: "Medical Experts", icon: "fas fa-user-md", color: "success" },
                                        { num: "15+", text: "Years Experience", icon: "fas fa-calendar", color: "info" },
                                        { num: "95+", text: "Success Rate", icon: "fas fa-trophy", color: "warning" }
                                    ].map((stat, idx) => (
                                        <div className="col-6" key={idx}>
                                            <div className="stat-card text-center p-3">
                                                <div className={`stat-icon bg-${stat.color}-soft text-${stat.color} mb-2`}>
                                                    <i className={stat.icon}></i>
                                                </div>
                                                <h4 className="fw-bold text-dark mb-1">{stat.num}</h4>
                                                <p className="text-muted small mb-0">{stat.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Services */}
            <section id="services" className="py-5 bg-light">
                <div className="container">
                    <div className="text-center mb-5">
                        <span className="badge bg-primary-soft text-primary px-3 py-2 rounded-pill mb-3">
                            Our Services
                        </span>
                        <h2 className="display-5 fw-bold text-dark mb-3">
                            Comprehensive Healthcare
                            <span className="text-primary">Solutions</span>
                        </h2>
                        <p className="lead text-muted">
                            From routine checkups to specialized treatments, we provide complete healthcare services
                        </p>
                    </div>
                    <div className="row g-4">
                        {[
                            {
                                title: "Routine Checkups",
                                desc: "Regular health screenings and preventive care to maintain your optimal health.",
                                icon: "fas fa-clipboard-check",
                                color: "primary"
                            },
                            {
                                title: "Vaccination",
                                desc: "Complete immunization services for all ages with the latest vaccines.",
                                icon: "fas fa-syringe",
                                color: "success"
                            },
                            {
                                title: "Specialty Consultations",
                                desc: "Expert consultations with specialized doctors across various medical fields.",
                                icon: "fas fa-user-md",
                                color: "info"
                            },
                            {
                                title: "Diagnostic Services",
                                desc: "Advanced diagnostic testing and imaging services for accurate diagnosis.",
                                icon: "fas fa-microscope",
                                color: "warning"
                            },
                            {
                                title: "Telehealth Services",
                                desc: "Remote consultations and digital health monitoring from the comfort of home.",
                                icon: "fas fa-video",
                                color: "danger"
                            },
                            {
                                title: "Wellness Programs",
                                desc: "Comprehensive wellness and preventive care programs for healthy living.",
                                icon: "fas fa-heart",
                                color: "secondary"
                            }
                        ].map((service, idx) => (
                            <div className="col-lg-4 col-md-6" key={idx}>
                                <div className="card border-0 shadow-sm h-100 service-card">
                                    <div className="card-body p-4">
                                        <div className={`service-icon bg-${service.color}-soft text-${service.color} mb-3`}>
                                            <i className={service.icon}></i>
                                        </div>
                                        <h5 className="fw-bold text-dark mb-3">{service.title}</h5>
                                        <p className="text-muted mb-4">{service.desc}</p>
                                        <a href="#contact" className={`btn btn-outline-${service.color} btn-sm rounded-pill`}>
                                            Learn More
                                            <i className="fas fa-arrow-right ms-2"></i>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Doctors */}
            <section id="team" className="py-5 bg-white">
                <div className="container">
                    <div className="text-center mb-5">
                        <span className="badge bg-primary-soft text-primary px-3 py-2 rounded-pill mb-3">
                            Our Team
                        </span>
                        <h2 className="display-5 fw-bold text-dark mb-3">
                            Meet Our Expert
                            <span className="text-primary">Medical Team</span>
                        </h2>
                        <p className="lead text-muted">
                            Experienced healthcare professionals dedicated to your well-being
                        </p>
                    </div>
                    <div className="row g-4">
                        {[
                            {
                                name: "Dr. Darry Milin",
                                spec: "Neurologist",
                                experience: "15+ Years",
                                rating: "4.9",
                                patients: "2000+",
                                color: "primary"
                            },
                            {
                                name: "Dr. Salman Ahmed",
                                spec: "Cardiac Surgeon",
                                experience: "20+ Years",
                                rating: "4.8",
                                patients: "1500+",
                                color: "success"
                            },
                            {
                                name: "Dr. Santa Binte",
                                spec: "Oncologist",
                                experience: "12+ Years",
                                rating: "4.9",
                                patients: "1800+",
                                color: "info"
                            }
                        ].map((doc, idx) => (
                            <div className="col-lg-4 col-md-6" key={idx}>
                                <div className="card border-0 shadow-sm h-100 doctor-card">
                                    <div className="card-body text-center p-4">
                                        <div className={`doctor-avatar bg-${doc.color}-soft text-${doc.color} mb-3`}>
                                            <i className="fas fa-user-md"></i>
                                        </div>
                                        <h5 className="fw-bold text-dark mb-2">{doc.name}</h5>
                                        <p className={`text-${doc.color} fw-semibold mb-3`}>{doc.spec}</p>
                                        <div className="row text-center mb-3">
                                            <div className="col-4">
                                                <small className="text-muted d-block">Experience</small>
                                                <strong className="text-dark">{doc.experience}</strong>
                                            </div>
                                            <div className="col-4">
                                                <small className="text-muted d-block">Rating</small>
                                                <strong className="text-warning">
                                                    <i className="fas fa-star"></i> {doc.rating}
                                                </strong>
                                            </div>
                                            <div className="col-4">
                                                <small className="text-muted d-block">Patients</small>
                                                <strong className="text-dark">{doc.patients}</strong>
                                            </div>
                                        </div>
                                        <Link to="/register" className={`btn btn-outline-${doc.color} btn-sm rounded-pill px-4`}>
                                            Book Appointment
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer id="contact" className="bg-dark text-white py-5 mt-auto">
                <div className="container">
                    <div className="row g-4">
                        <div className="col-lg-4 col-md-6">
                            <div className="footer-brand mb-4">
                                <h4 className="fw-bold text-gradient mb-3">
                                    <i className="fas fa-heartbeat me-2"></i>
                                    MediFlow
                                </h4>
                                <p className="text-light mb-3">
                                    Your trusted healthcare partner, providing compassionate care and innovative medical solutions for a healthier tomorrow.
                                </p>
                                <div className="social-links">
                                    <a href="#" className="btn btn-outline-light btn-sm rounded-circle me-2">
                                        <i className="fab fa-facebook-f"></i>
                                    </a>
                                    <a href="#" className="btn btn-outline-light btn-sm rounded-circle me-2">
                                        <i className="fab fa-twitter"></i>
                                    </a>
                                    <a href="#" className="btn btn-outline-light btn-sm rounded-circle me-2">
                                        <i className="fab fa-instagram"></i>
                                    </a>
                                    <a href="#" className="btn btn-outline-light btn-sm rounded-circle">
                                        <i className="fab fa-linkedin-in"></i>
                                    </a>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-2 col-md-6">
                            <h5 className="fw-bold mb-3">Quick Links</h5>
                            <ul className="list-unstyled footer-links">
                                <li><a href="#about" className="text-light text-decoration-none">About Us</a></li>
                                <li><a href="#services" className="text-light text-decoration-none">Services</a></li>
                                <li><a href="#team" className="text-light text-decoration-none">Our Team</a></li>
                                <li><Link to="/register" className="text-light text-decoration-none">Register</Link></li>
                                <li><Link to="/login" className="text-light text-decoration-none">Login</Link></li>
                            </ul>
                        </div>
                        <div className="col-lg-3 col-md-6">
                            <h5 className="fw-bold mb-3">Services</h5>
                            <ul className="list-unstyled footer-links">
                                <li><a href="#services" className="text-light text-decoration-none">Emergency Care</a></li>
                                <li><a href="#services" className="text-light text-decoration-none">Consultations</a></li>
                                <li><a href="#services" className="text-light text-decoration-none">Diagnostics</a></li>
                                <li><a href="#services" className="text-light text-decoration-none">Telehealth</a></li>
                                <li><a href="#services" className="text-light text-decoration-none">Wellness</a></li>
                            </ul>
                        </div>
                        <div className="col-lg-3 col-md-6">
                            <h5 className="fw-bold mb-3">Contact Info</h5>
                            <div className="contact-info">
                                <div className="d-flex align-items-center mb-2">
                                    <i className="fas fa-map-marker-alt text-primary me-3"></i>
                                    <span className="text-light">96, ABC Street, Chennai, Tamil Nadu</span>
                                </div>
                                <div className="d-flex align-items-center mb-2">
                                    <i className="fas fa-phone text-primary me-3"></i>
                                    <span className="text-light">+91 5311-283421</span>
                                </div>
                                <div className="d-flex align-items-center mb-2">
                                    <i className="fas fa-envelope text-primary me-3"></i>
                                    <span className="text-light">help@mediflow.com</span>
                                </div>
                                <div className="d-flex align-items-center">
                                    <i className="fas fa-clock text-primary me-3"></i>
                                    <span className="text-light">24/7 Emergency Service</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <hr className="my-4 border-secondary" />
                    <div className="row align-items-center">
                        <div className="col-md-6">
                            <p className="mb-0 text-light">
                                &copy; 2024 MediFlow. All rights reserved.
                            </p>
                        </div>
                        <div className="col-md-6 text-md-end">
                            <a href="#" className="text-light text-decoration-none me-3">Privacy Policy</a>
                            <a href="#" className="text-light text-decoration-none">Terms of Service</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default HomePage;
