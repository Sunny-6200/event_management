import React from 'react';
import { Container, Row, Col, Button, Accordion } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaAward, FaCheckCircle, FaClipboardCheck, FaGlobeAsia, FaShieldAlt } from 'react-icons/fa';
import '../../assets/styles/Client.css';
import EventAbout from '../../assets/images/about-event.gif';
import NewBeginning from '../../assets/images/new-beginning.png';
import Conference from '../../assets/images/conference.jpg';

const milestones = [
    { year: '2000', label: 'Founded with a focus on corporate event execution.' },
    { year: '2008', label: 'Expanded into conferences, launch events, and public ceremonies.' },
    { year: '2016', label: 'Built an integrated supplier and production management network.' },
    { year: '2026', label: 'Delivering premium event programs for enterprise clients.' },
];

const values = [
    { icon: FaShieldAlt, title: 'Reliable control', text: 'Clear ownership, risk planning, and production checklists for each event.' },
    { icon: FaAward, title: 'Premium craft', text: 'Design, staging, hospitality, and content are shaped around the brand moment.' },
    { icon: FaGlobeAsia, title: 'Local insight', text: 'Vietnam market knowledge with a service model suitable for corporate standards.' },
    { icon: FaClipboardCheck, title: 'Measured delivery', text: 'Timelines, budgets, approvals, and post-event learning are documented.' },
];

function About() {
    return (
        <main className="premium-page about-page">
            <section
                className="premium-hero about-hero"
                style={{ backgroundImage: `linear-gradient(90deg, rgba(8, 16, 33, 0.86), rgba(8, 16, 33, 0.45)), url(${Conference})` }}
                aria-labelledby="about-title"
            >
                <Container>
                    <Row className="align-items-center min-vh-hero">
                        <Col lg={8}>
                            <span className="section-kicker">About EventPro</span>
                            <h1 id="about-title">A senior event partner for business-critical experiences.</h1>
                            <p className="hero-copy">
                                EventPro blends strategy, creative production, logistics, and live operation so
                                corporate teams can deliver high-impact events with confidence.
                            </p>
                            <div className="hero-actions">
                                <Button as={Link} to="/portfolio" className="premium-btn">
                                    View our work <FaArrowRight aria-hidden="true" />
                                </Button>
                                <Button as={Link} to="/booking" variant="outline-light" className="premium-btn ghost">
                                    Plan with us
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section">
                <Container>
                    <Row className="align-items-center g-5">
                        <Col lg={6}>
                            <span className="section-kicker">Company profile</span>
                            <h2>Built for disciplined planning and polished live moments.</h2>
                            <p className="section-copy">
                                Since 2000, EventPro has supported brands with opening ceremonies, product launches,
                                conferences, roadshows, gala events, and public-facing activations. Our advantage is
                                a practical production mindset: every creative idea is backed by a schedule, budget,
                                supplier plan, contingency path, and guest experience map.
                            </p>
                            <div className="check-list">
                                <p><FaCheckCircle aria-hidden="true" /> Dedicated producer and account lead</p>
                                <p><FaCheckCircle aria-hidden="true" /> Venue, supplier, and run-sheet coordination</p>
                                <p><FaCheckCircle aria-hidden="true" /> Brand, media, guest, and stakeholder alignment</p>
                            </div>
                        </Col>
                        <Col lg={6}>
                            <img src={EventAbout} alt="EventPro event planning team" className="premium-image" />
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section muted-section">
                <Container>
                    <div className="section-heading">
                        <span className="section-kicker">Milestones</span>
                        <h2>Two decades of production learning shaped into a reliable system.</h2>
                    </div>
                    <div className="timeline-grid">
                        {milestones.map((item) => (
                            <div className="timeline-item" key={item.year}>
                                <span>{item.year}</span>
                                <p>{item.label}</p>
                            </div>
                        ))}
                    </div>
                </Container>
            </section>

            <section className="premium-section">
                <Container>
                    <Row className="align-items-center g-5">
                        <Col lg={5}>
                            <img src={NewBeginning} alt="EventPro milestone event" className="premium-image" />
                        </Col>
                        <Col lg={7}>
                            <span className="section-kicker">Operating principles</span>
                            <h2>Premium events need creativity and operational certainty.</h2>
                            <Row className="g-3 mt-2">
                                {values.map((value) => {
                                    const Icon = value.icon;
                                    return (
                                        <Col md={6} key={value.title}>
                                            <div className="value-card">
                                                <Icon aria-hidden="true" />
                                                <strong>{value.title}</strong>
                                                <p>{value.text}</p>
                                            </div>
                                        </Col>
                                    );
                                })}
                            </Row>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section muted-section">
                <Container>
                    <Row className="g-5">
                        <Col lg={5}>
                            <span className="section-kicker">FAQ</span>
                            <h2>Questions clients ask before choosing EventPro.</h2>
                            <p className="section-copy">
                                These answers help your team understand how we start, scope, and manage a project.
                            </p>
                        </Col>
                        <Col lg={7}>
                            <Accordion className="premium-accordion" defaultActiveKey="0">
                                <Accordion.Item eventKey="0">
                                    <Accordion.Header>How early should we contact EventPro?</Accordion.Header>
                                    <Accordion.Body>
                                        For large corporate events, six to twelve weeks is ideal. We can also support
                                        urgent programs when scope, approvals, and budget are clear.
                                    </Accordion.Body>
                                </Accordion.Item>
                                <Accordion.Item eventKey="1">
                                    <Accordion.Header>Can EventPro manage the full event?</Accordion.Header>
                                    <Accordion.Body>
                                        Yes. We can handle concept, budget, venue coordination, suppliers, production,
                                        registration, guest experience, show operation, and reporting.
                                    </Accordion.Body>
                                </Accordion.Item>
                                <Accordion.Item eventKey="2">
                                    <Accordion.Header>Do you support custom brand requirements?</Accordion.Header>
                                    <Accordion.Body>
                                        Yes. We align staging, content, hospitality, signage, media touchpoints, and
                                        run-of-show details with each client's brand standards.
                                    </Accordion.Body>
                                </Accordion.Item>
                            </Accordion>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="conversion-section">
                <Container>
                    <Row className="align-items-center g-4">
                        <Col lg={8}>
                            <span className="section-kicker">Start with clarity</span>
                            <h2>Bring us your event objective. We will shape the plan.</h2>
                            <p>EventPro can help define format, budget, guest experience, and production requirements.</p>
                        </Col>
                        <Col lg={4} className="text-lg-end">
                            <Button as={Link} to="/booking" className="premium-btn light">
                                Book a consultation <FaArrowRight aria-hidden="true" />
                            </Button>
                        </Col>
                    </Row>
                </Container>
            </section>
        </main>
    );
}

export default About;
