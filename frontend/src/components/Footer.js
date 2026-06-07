import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaFacebookF, FaMapMarkerAlt, FaPhoneAlt, FaYoutube } from 'react-icons/fa';
import '../assets/styles/Client.css';

function Footer() {
    return (
        <footer className="premium-footer">
            <Container>
                <Row className="g-4 align-items-start">
                    <Col lg={4}>
                        <h2>EventPro</h2>
                        <p>
                            Premium event management for launches, conferences, ceremonies, activations,
                            and corporate experiences across Vietnam.
                        </p>
                        <div className="footer-social">
                            <a href="https://facebook.com" aria-label="Facebook"><FaFacebookF aria-hidden="true" /></a>
                            <a href="https://youtube.com" aria-label="YouTube"><FaYoutube aria-hidden="true" /></a>
                        </div>
                    </Col>
                    <Col sm={6} lg={2}>
                        <h3>Company</h3>
                        <Link to="/about">About</Link>
                        <Link to="/event-types">Services</Link>
                        <Link to="/portfolio">Projects</Link>
                        <Link to="/blog">News</Link>
                    </Col>
                    <Col sm={6} lg={3}>
                        <h3>Contact</h3>
                        <p><FaPhoneAlt aria-hidden="true" /> 0986.989.626</p>
                        <p><FaMapMarkerAlt aria-hidden="true" /> 28 Dien Bien Phu, Ba Dinh, Ha Noi</p>
                        <p>Business hours: 8:00 AM to 10:00 PM</p>
                    </Col>
                    <Col lg={3}>
                        <h3>Plan an event</h3>
                        <p>Send a short brief and receive a practical recommendation from our production team.</p>
                        <Button as={Link} to="/booking" className="premium-btn light footer-btn">
                            Book now <FaArrowRight aria-hidden="true" />
                        </Button>
                    </Col>
                </Row>
                <div className="footer-bottom">
                    <span>&copy; 2026 EventPro. All rights reserved.</span>
                    <span>Designed for professional event planning and inquiry conversion.</span>
                </div>
            </Container>
        </footer>
    );
}

export default Footer;
