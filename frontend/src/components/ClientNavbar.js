// frontend/src/components/ClientNavbar.js
import React, { useEffect, useState } from 'react';
import { Navbar, Nav, Container, NavDropdown, Button } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import axios from 'axios';
import { FaCalendarCheck, FaEnvelope, FaFacebookF, FaPhoneAlt, FaYoutube } from 'react-icons/fa';
import '../assets/styles/Client.css';

function ClientNavbar() {
    const [eventTypes, setEventTypes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch event types from the API
    useEffect(() => {
        const fetchEventTypes = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await axios.get('http://localhost:5000/api/event-types/public');
                console.log('API Response for event types:', response.data);
                const fetchedEventTypes = response.data.eventTypes || [];
                if (Array.isArray(fetchedEventTypes)) {
                    setEventTypes(fetchedEventTypes);
                } else {
                    console.error('Data eventTypes is not an array:', fetchedEventTypes);
                    setEventTypes([]);
                }
            } catch (error) {
                console.error('Error while loading event types:', error);
                setError('Unable to load event types. Please try again later.');
                setEventTypes([]);
            } finally {
                setLoading(false);
            }
        };
        fetchEventTypes();
    }, []);

    return (
        <header className="site-header">
            {/* Top Bar */}
            <div className="top-bar">
                <Container className="top-bar-inner">
                    <div className="top-bar-brand">
                        <span>EventPro Event Management Company</span>
                    </div>
                    <div className="top-bar-links">
                        <a href="/blog">Blog</a>
                        <a href="/portfolio">Projects</a>
                        <a href="mailto:support@eventpro.com">
                            <FaEnvelope aria-hidden="true" /> support@eventpro.com
                        </a>
                        <a href="tel:0986989626">
                            <FaPhoneAlt aria-hidden="true" /> 0986.989.626
                        </a>
                        <div className="social-icons">
                            <a href="https://facebook.com" aria-label="Facebook">
                                <FaFacebookF aria-hidden="true" />
                            </a>
                            <a href="https://youtube.com" aria-label="YouTube">
                                <FaYoutube aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </Container>
            </div>

            {/* Main Navbar */}
            <Navbar expand="lg" className="client-navbar" sticky="top">
                <Container>
                    <Navbar.Brand as={NavLink} to="/">
                        EventPro
                    </Navbar.Brand>
                    <Navbar.Toggle aria-controls="client-nav" />
                    <Navbar.Collapse id="client-nav">
                        <Nav className="ms-auto">
                            <Nav.Link
                                as={NavLink}
                                to="/"
                                end
                                className={({ isActive }) => (isActive ? 'active' : '')}
                            >
                                Home
                            </Nav.Link>
                            <Nav.Link
                                as={NavLink}
                                to="/about"
                                className={({ isActive }) => (isActive ? 'active' : '')}
                            >
                                About
                            </Nav.Link>
                            <NavDropdown title="Event Services" id="services-dropdown">
                                <NavDropdown.Item as={NavLink} to="/event-types">
                                    View All Event Types
                                </NavDropdown.Item>
                                <NavDropdown.Divider />
                                {loading ? (
                                    <NavDropdown.Item disabled>
                                        Loading event types...
                                    </NavDropdown.Item>
                                ) : error ? (
                                    <NavDropdown.Item disabled>
                                        {error}
                                    </NavDropdown.Item>
                                ) : eventTypes.length > 0 ? (
                                    eventTypes.map((type) => (
                                        <NavDropdown.Item
                                            key={type._id}
                                            as={NavLink}
                                            to={`/event-types/${type.typeCode}`}
                                        >
                                            {type.name}
                                        </NavDropdown.Item>
                                    ))
                                ) : (
                                    <NavDropdown.Item disabled>
                                        No event types yet
                                    </NavDropdown.Item>
                                )}
                            </NavDropdown>
                            <Nav.Link
                                as={NavLink}
                                to="/portfolio"
                                className={({ isActive }) => (isActive ? 'active' : '')}
                            >
                                Projects
                            </Nav.Link>
                            <Nav.Link
                                as={NavLink}
                                to="/blog"
                                className={({ isActive }) => (isActive ? 'active' : '')}
                            >
                                News
                            </Nav.Link>
                            <Nav.Link
                                as={NavLink}
                                to="/contact"
                                className={({ isActive }) => (isActive ? 'active' : '')}
                            >
                                Contact
                            </Nav.Link>
                            <Nav.Link
                                as={NavLink}
                                to="/login"
                                className={({ isActive }) => (isActive ? 'active' : '')}
                            >
                                Login
                            </Nav.Link>
                            <Button as={NavLink} to="/booking" className="nav-booking-btn">
                                <FaCalendarCheck aria-hidden="true" /> Book
                            </Button>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </header>
    );
}

export default ClientNavbar;
