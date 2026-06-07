import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Container, Row, Col, Form, Button, Spinner, Accordion, ProgressBar } from 'react-bootstrap';
import { ToastContainer, toast } from 'react-toastify';
import { FaArrowRight, FaCalendarAlt, FaCheckCircle, FaClock, FaEnvelope, FaPhoneAlt, FaUserTie } from 'react-icons/fa';
import 'react-toastify/dist/ReactToastify.css';
import '../../assets/styles/Client.css';
import Conference from '../../assets/images/conference.jpg';

const planningSteps = [
    'Share your event objective',
    'Select service and target date',
    'Receive consultation from EventPro',
    'Confirm scope, venue, budget, and production plan',
];

const serviceLevels = [
    'Concept only',
    'Planning and production',
    'Full-service event management',
];

const BookingForm = () => {
    const [formData, setFormData] = useState({
        customerName: '',
        email: '',
        eventType: '',
        eventDate: '',
        phone: '',
        audienceSize: '',
        serviceLevel: '',
        brief: '',
    });
    const [eventTypes, setEventTypes] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchEventTypes = async () => {
            setLoading(true);
            try {
                const response = await axios.get('/api/event-types/public');
                setEventTypes(Array.isArray(response.data.eventTypes) ? response.data.eventTypes : []);
            } catch (error) {
                console.error('Error while loading event types:', error);
                setEventTypes([]);
                toast.error('Unable to load event types');
            } finally {
                setLoading(false);
            }
        };
        fetchEventTypes();
    }, []);

    const completion = useMemo(() => {
        const requiredFields = ['customerName', 'email', 'eventType', 'eventDate'];
        const completeFields = requiredFields.filter((field) => formData[field]).length;
        return Math.round((completeFields / requiredFields.length) * 100);
    }, [formData]);

    const selectedType = useMemo(() => (
        eventTypes.find((type) => type.name === formData.eventType)
    ), [eventTypes, formData.eventType]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post('/api/bookings/public', {
                customerName: formData.customerName,
                email: formData.email,
                eventType: formData.eventType,
                eventDate: formData.eventDate,
            });
            toast.success('Booking request sent successfully!');
            setFormData({
                customerName: '',
                email: '',
                eventType: '',
                eventDate: '',
                phone: '',
                audienceSize: '',
                serviceLevel: '',
                brief: '',
            });
        } catch (error) {
            console.error('Error while sending booking request:', error);
            toast.error(error.response?.data?.message || 'Unable to send booking request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="premium-page booking-page">
            <ToastContainer position="top-right" />
            <section
                className="premium-hero booking-hero"
                style={{ backgroundImage: `linear-gradient(90deg, rgba(8, 16, 33, 0.88), rgba(8, 16, 33, 0.45)), url(${Conference})` }}
                aria-labelledby="booking-title"
            >
                <Container>
                    <Row className="align-items-center min-vh-hero">
                        <Col lg={8}>
                            <span className="section-kicker">Book now</span>
                            <h1 id="booking-title">Start your event brief with a focused consultation request.</h1>
                            <p className="hero-copy">
                                Share the essential details and EventPro will follow up with a practical next step for
                                planning, production, venue coordination, and guest experience.
                            </p>
                            <div className="hero-actions">
                                <a href="tel:0986989626" className="premium-btn anchor-btn">
                                    <FaPhoneAlt aria-hidden="true" /> Call hotline
                                </a>
                                <a href="mailto:support@eventpro.com" className="premium-btn ghost anchor-btn">
                                    <FaEnvelope aria-hidden="true" /> Email us
                                </a>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section muted-section">
                <Container>
                    <Row className="g-4">
                        <Col lg={7}>
                            <div className="booking-form-panel">
                                <div className="form-panel-header">
                                    <div>
                                        <span className="section-kicker">Consultation request</span>
                                        <h2>Tell us what you want to organize.</h2>
                                    </div>
                                    <div className="progress-badge">{completion}%</div>
                                </div>
                                <ProgressBar now={completion} aria-label="Required form completion" className="booking-progress" />

                                <Form onSubmit={handleSubmit}>
                                    <Row className="g-3">
                                        <Col md={6}>
                                            <Form.Group controlId="customerName">
                                                <Form.Label><FaUserTie aria-hidden="true" /> Full name</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    name="customerName"
                                                    value={formData.customerName}
                                                    onChange={handleChange}
                                                    required
                                                    placeholder="Your name"
                                                    disabled={loading}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group controlId="email">
                                                <Form.Label><FaEnvelope aria-hidden="true" /> Work email</Form.Label>
                                                <Form.Control
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    required
                                                    placeholder="name@company.com"
                                                    disabled={loading}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group controlId="eventType">
                                                <Form.Label>Event service</Form.Label>
                                                <Form.Select
                                                    name="eventType"
                                                    value={formData.eventType}
                                                    onChange={handleChange}
                                                    required
                                                    disabled={loading || eventTypes.length === 0}
                                                >
                                                    <option value="">Select event service</option>
                                                    {eventTypes.map((type) => (
                                                        <option key={type._id} value={type.name}>
                                                            {type.name}
                                                        </option>
                                                    ))}
                                                </Form.Select>
                                                {eventTypes.length === 0 && !loading && (
                                                    <Form.Text className="text-danger">
                                                        No event types available
                                                    </Form.Text>
                                                )}
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group controlId="eventDate">
                                                <Form.Label><FaCalendarAlt aria-hidden="true" /> Target event date</Form.Label>
                                                <Form.Control
                                                    type="date"
                                                    name="eventDate"
                                                    value={formData.eventDate}
                                                    onChange={handleChange}
                                                    required
                                                    disabled={loading}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group controlId="phone">
                                                <Form.Label>Phone</Form.Label>
                                                <Form.Control
                                                    type="tel"
                                                    name="phone"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    placeholder="Optional phone number"
                                                    disabled={loading}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group controlId="audienceSize">
                                                <Form.Label>Estimated audience</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    min="1"
                                                    name="audienceSize"
                                                    value={formData.audienceSize}
                                                    onChange={handleChange}
                                                    placeholder="Example: 300"
                                                    disabled={loading}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group controlId="serviceLevel">
                                                <Form.Label>Support level</Form.Label>
                                                <Form.Select
                                                    name="serviceLevel"
                                                    value={formData.serviceLevel}
                                                    onChange={handleChange}
                                                    disabled={loading}
                                                >
                                                    <option value="">Choose support level</option>
                                                    {serviceLevels.map((level) => (
                                                        <option value={level} key={level}>{level}</option>
                                                    ))}
                                                </Form.Select>
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group controlId="brief">
                                                <Form.Label>Event goal</Form.Label>
                                                <Form.Control
                                                    as="textarea"
                                                    rows={1}
                                                    name="brief"
                                                    value={formData.brief}
                                                    onChange={handleChange}
                                                    placeholder="Launch, ceremony, conference, brand activation..."
                                                    disabled={loading}
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Button type="submit" className="premium-btn submit-btn" disabled={loading}>
                                        {loading ? (
                                            <>
                                                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                                                Sending request
                                            </>
                                        ) : (
                                            <>
                                                Send booking request <FaArrowRight aria-hidden="true" />
                                            </>
                                        )}
                                    </Button>
                                </Form>
                            </div>
                        </Col>
                        <Col lg={5}>
                            <aside className="booking-summary-panel">
                                <span className="section-kicker">Request summary</span>
                                <h3>{formData.eventType || 'Select an event service'}</h3>
                                <p>{selectedType?.description || 'Your request will help our team recommend a planning path and production scope.'}</p>
                                <div className="summary-list">
                                    <p><FaCalendarAlt aria-hidden="true" /> {formData.eventDate || 'Event date pending'}</p>
                                    <p><FaClock aria-hidden="true" /> Response target: within 24 hours</p>
                                    <p><FaCheckCircle aria-hidden="true" /> Required details are kept short for faster inquiry flow</p>
                                </div>
                                <div className="planning-steps">
                                    {planningSteps.map((step, index) => (
                                        <div key={step}>
                                            <span>{index + 1}</span>
                                            <strong>{step}</strong>
                                        </div>
                                    ))}
                                </div>
                            </aside>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section">
                <Container>
                    <Row className="g-5">
                        <Col lg={5}>
                            <span className="section-kicker">Booking FAQ</span>
                            <h2>What happens after you submit?</h2>
                            <p className="section-copy">
                                The form creates a booking request in the EventPro system. Our team can then qualify
                                your event and recommend the right planning path.
                            </p>
                        </Col>
                        <Col lg={7}>
                            <Accordion className="premium-accordion" defaultActiveKey="0">
                                <Accordion.Item eventKey="0">
                                    <Accordion.Header>Is this a confirmed booking?</Accordion.Header>
                                    <Accordion.Body>
                                        No. It is a consultation request. EventPro will review the details and confirm
                                        scope, availability, budget, and next steps before approval.
                                    </Accordion.Body>
                                </Accordion.Item>
                                <Accordion.Item eventKey="1">
                                    <Accordion.Header>What information should I prepare?</Accordion.Header>
                                    <Accordion.Body>
                                        Useful details include date, venue, audience size, format, brand requirements,
                                        budget range, agenda, and any VIP or media needs.
                                    </Accordion.Body>
                                </Accordion.Item>
                                <Accordion.Item eventKey="2">
                                    <Accordion.Header>Can EventPro support urgent events?</Accordion.Header>
                                    <Accordion.Body>
                                        Yes, when the objective, approvals, and core requirements are clear. The team
                                        will recommend a realistic delivery plan based on timing.
                                    </Accordion.Body>
                                </Accordion.Item>
                            </Accordion>
                        </Col>
                    </Row>
                </Container>
            </section>
        </main>
    );
};

export default BookingForm;
