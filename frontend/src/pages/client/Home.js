import React from 'react';
import { Container, Button, Row, Col, Card, Carousel } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
    FaArrowRight,
    FaCalendarCheck,
    FaChartLine,
    FaCheckCircle,
    FaHandshake,
    FaLightbulb,
    FaMedal,
    FaPlay,
    FaSearch,
    FaStar,
    FaUsers,
} from 'react-icons/fa';
import '../../assets/styles/Client.css';

import VietinBankLogo from '../../assets/images/vietinbank.png';
import MbbankLogo from '../../assets/images/mb-bank.png';
import NisseiLogo from '../../assets/images/nissei.png';
import SamSungLogo from '../../assets/images/samsung.png';
import SonyLogo from '../../assets/images/sony.png';
import VietCombankLogo from '../../assets/images/vietcombank.jpeg';
import VrbLogo from '../../assets/images/vrb.png';
import HeroEvent1 from '../../assets/images/hero-event-1.png';
import HeroEvent2 from '../../assets/images/hero-event-2.png';
import EventHome from '../../assets/images/Event_Home.png';
import ProductLaunch from '../../assets/images/product-launch.jpg';
import Inauguration from '../../assets/images/inauguration.jpeg';
import Groundbreaking from '../../assets/images/groundbreaking.jpg';
import EventPerformance from '../../assets/images/event-performance.jpg';
import Conference from '../../assets/images/conference.jpg';

const services = [
    {
        title: 'Product Launches',
        text: 'Launch strategy, guest journey, stage direction, media moments, and full production control.',
        image: ProductLaunch,
        icon: FaLightbulb,
    },
    {
        title: 'Conferences & Seminars',
        text: 'Professional agendas, speaker support, registration flows, livestream, and audience engagement.',
        image: Conference,
        icon: FaUsers,
    },
    {
        title: 'Opening Ceremonies',
        text: 'Formal ceremonies with protocol planning, VIP reception, ribbon moments, and brand staging.',
        image: Inauguration,
        icon: FaMedal,
    },
    {
        title: 'Groundbreaking Events',
        text: 'Construction milestone events with site logistics, authority coordination, and safety planning.',
        image: Groundbreaking,
        icon: FaHandshake,
    },
    {
        title: 'Roadshows & Activation',
        text: 'Mobile brand experiences designed for awareness, lead capture, and measurable campaign impact.',
        image: EventPerformance,
        icon: FaChartLine,
    },
    {
        title: 'Gala & Performance',
        text: 'Premium entertainment, show calling, creative concepts, lighting, sound, and guest hospitality.',
        image: EventHome,
        icon: FaCalendarCheck,
    },
];

const stats = [
    { value: '25+', label: 'Years of event delivery' },
    { value: '1,200+', label: 'Corporate events produced' },
    { value: '98%', label: 'Client satisfaction rate' },
    { value: '24/7', label: 'Production support desk' },
];

const process = [
    'Discovery workshop',
    'Creative concept',
    'Budget and timeline',
    'Production management',
    'Live operation',
    'Post-event reporting',
];

const partners = [
    { name: 'Vietcombank', logo: VietCombankLogo },
    { name: 'VietinBank', logo: VietinBankLogo },
    { name: 'MB Bank', logo: MbbankLogo },
    { name: 'VRB', logo: VrbLogo },
    { name: 'Samsung', logo: SamSungLogo },
    { name: 'Nissei', logo: NisseiLogo },
    { name: 'Sony', logo: SonyLogo },
];

function Home() {
    return (
        <main className="premium-page home-page">
            <section className="premium-hero home-hero" aria-labelledby="home-title">
                <Carousel fade indicators={false} controls interval={5000}>
                    {[HeroEvent1, HeroEvent2].map((image, index) => (
                        <Carousel.Item key={image}>
                            <div
                                className="premium-hero-slide"
                                style={{ backgroundImage: `linear-gradient(90deg, rgba(8, 16, 33, 0.82), rgba(8, 16, 33, 0.35)), url(${image})` }}
                            >
                                <Container>
                                    <Row className="align-items-center min-vh-hero">
                                        <Col lg={7}>
                                            <span className="section-kicker">Enterprise event management</span>
                                            <h1 id={index === 0 ? 'home-title' : undefined}>
                                                High-end events designed to move audiences and grow brands.
                                            </h1>
                                            <p className="hero-copy">
                                                EventPro plans, produces, and operates premium corporate events with
                                                strategy, creative direction, logistics, technology, and measurable outcomes.
                                            </p>
                                            <div className="hero-actions">
                                                <Button as={Link} to="/booking" className="premium-btn">
                                                    Book a consultation <FaArrowRight aria-hidden="true" />
                                                </Button>
                                                <Button as={Link} to="/portfolio" variant="outline-light" className="premium-btn ghost">
                                                    View projects
                                                </Button>
                                            </div>
                                        </Col>
                                        <Col lg={5} className="d-none d-lg-block">
                                            <div className="hero-insight-panel">
                                                <div className="panel-icon"><FaPlay aria-hidden="true" /></div>
                                                <p>Live production readiness</p>
                                                <strong>Concept to showtime in one managed workflow</strong>
                                                <ul>
                                                    <li><FaCheckCircle aria-hidden="true" /> Dedicated producer team</li>
                                                    <li><FaCheckCircle aria-hidden="true" /> Vendor and venue coordination</li>
                                                    <li><FaCheckCircle aria-hidden="true" /> Guest experience optimization</li>
                                                </ul>
                                            </div>
                                        </Col>
                                    </Row>
                                </Container>
                            </div>
                        </Carousel.Item>
                    ))}
                </Carousel>
            </section>

            <section className="premium-band stat-band" aria-label="Company results">
                <Container>
                    <Row className="g-3">
                        {stats.map((stat) => (
                            <Col xs={6} lg={3} key={stat.label}>
                                <div className="stat-card">
                                    <strong>{stat.value}</strong>
                                    <span>{stat.label}</span>
                                </div>
                            </Col>
                        ))}
                    </Row>
                </Container>
            </section>

            <section className="premium-section" aria-labelledby="services-title">
                <Container>
                    <div className="section-heading">
                        <span className="section-kicker">What we produce</span>
                        <h2 id="services-title">Event services built for brand-critical moments</h2>
                        <p>
                            Flexible service modules for corporate launches, public ceremonies, conferences,
                            roadshows, entertainment programs, and integrated campaigns.
                        </p>
                    </div>
                    <Row className="g-4">
                        {services.map((service) => {
                            const Icon = service.icon;
                            return (
                                <Col md={6} lg={4} key={service.title}>
                                    <Card className="premium-card service-card-v2 h-100">
                                        <div className="card-media">
                                            <Card.Img src={service.image} alt={service.title} />
                                            <span><Icon aria-hidden="true" /></span>
                                        </div>
                                        <Card.Body>
                                            <Card.Title>{service.title}</Card.Title>
                                            <Card.Text>{service.text}</Card.Text>
                                            <Link to="/event-types" className="inline-link">
                                                Explore service <FaArrowRight aria-hidden="true" />
                                            </Link>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            );
                        })}
                    </Row>
                </Container>
            </section>

            <section className="premium-section muted-section">
                <Container>
                    <Row className="align-items-center g-5">
                        <Col lg={5}>
                            <span className="section-kicker">How we work</span>
                            <h2>One accountable partner from brief to post-event report.</h2>
                            <p className="section-copy">
                                We combine creative planning, procurement, production management, and live operation
                                in a single delivery system, so your internal team has clarity at every stage.
                            </p>
                            <Button as={Link} to="/about" className="premium-btn">
                                Meet EventPro <FaArrowRight aria-hidden="true" />
                            </Button>
                        </Col>
                        <Col lg={7}>
                            <div className="process-grid">
                                {process.map((step, index) => (
                                    <div className="process-step" key={step}>
                                        <span>{String(index + 1).padStart(2, '0')}</span>
                                        <strong>{step}</strong>
                                    </div>
                                ))}
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section">
                <Container>
                    <Row className="g-4 align-items-stretch">
                        <Col lg={5}>
                            <div className="testimonial-feature h-100">
                                <div className="stars" aria-label="Five star rating">
                                    {[...Array(5)].map((_, index) => (
                                        <FaStar key={index} aria-hidden="true" />
                                    ))}
                                </div>
                                <blockquote>
                                    EventPro gave us a calm, senior production team and a polished guest experience.
                                    Their planning discipline made a complex launch feel simple.
                                </blockquote>
                                <p>Nguyen Phuong Nga, Corporate Client</p>
                            </div>
                        </Col>
                        <Col lg={7}>
                            <div className="gallery-grid">
                                {[ProductLaunch, Conference, Groundbreaking, Inauguration].map((image, index) => (
                                    <img src={image} alt={`Event production highlight ${index + 1}`} key={image} />
                                ))}
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section partner-section">
                <Container>
                    <div className="section-heading compact">
                        <span className="section-kicker">Trusted by leading brands</span>
                        <h2>Corporate clients choose EventPro for reliable execution.</h2>
                    </div>
                    <div className="partner-marquee" aria-label="Client logos">
                        {partners.map((partner) => (
                            <div className="partner-tile" key={partner.name}>
                                <img src={partner.logo} alt={partner.name} />
                            </div>
                        ))}
                    </div>
                </Container>
            </section>

            <section className="conversion-section">
                <Container>
                    <Row className="align-items-center g-4">
                        <Col lg={8}>
                            <span className="section-kicker">Ready to plan?</span>
                            <h2>Tell us your event goal and receive a curated production proposal.</h2>
                            <p>Share the date, venue, audience size, and event objective. We will help shape the next step.</p>
                        </Col>
                        <Col lg={4} className="text-lg-end">
                            <Button as={Link} to="/booking" className="premium-btn light">
                                Start booking <FaCalendarCheck aria-hidden="true" />
                            </Button>
                            <Button as={Link} to="/portfolio" variant="link" className="conversion-link">
                                <FaSearch aria-hidden="true" /> Browse case studies
                            </Button>
                        </Col>
                    </Row>
                </Container>
            </section>
        </main>
    );
}

export default Home;
