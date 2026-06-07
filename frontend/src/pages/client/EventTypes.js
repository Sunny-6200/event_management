import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Container, Row, Col, Card, Button, Pagination, Spinner, Form, Badge } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { FaArrowRight, FaCalendarAlt, FaFilter, FaMapMarkerAlt, FaSearch, FaSlidersH } from 'react-icons/fa';
import '../../assets/styles/Client.css';
import Conference from '../../assets/images/conference.jpg';
import ProductLaunch from '../../assets/images/product-launch.jpg';
import EventPerformance from '../../assets/images/event-performance.jpg';

const serviceHighlights = [
    'Concept and creative direction',
    'Venue and supplier coordination',
    'Stage, sound, lighting, and media',
    'Guest journey and registration',
    'Live show calling and reporting',
];

function EventTypes() {
    const { typeCode } = useParams();
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [eventTypes, setEventTypes] = useState([]);
    const [eventTypeName, setEventTypeName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalEvents, setTotalEvents] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortMode, setSortMode] = useState('latest');
    const limit = 6;

    const fetchEventTypes = useCallback(async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/event-types/public');
            const fetchedEventTypes = Array.isArray(response.data.eventTypes) ? response.data.eventTypes : [];
            setEventTypes(fetchedEventTypes);

            if (typeCode) {
                const eventType = fetchedEventTypes.find((type) => type.typeCode === typeCode);
                setEventTypeName(eventType ? eventType.name : 'Selected service');
            } else {
                setEventTypeName('All event services');
            }
        } catch (error) {
            console.error('Error while loading event types:', error);
            setError('Unable to load event types.');
        }
    }, [typeCode]);

    const fetchEvents = useCallback(async (page = 1) => {
        setLoading(true);
        setError(null);
        try {
            let url = `http://localhost:5000/api/events/public?page=${page}&limit=${limit}`;
            if (typeCode) {
                url += `&typeCode=${typeCode}`;
            }
            const response = await axios.get(url, { timeout: 5000 });
            const eventsData = Array.isArray(response.data.events) ? response.data.events : [];
            setEvents(eventsData);
            setCurrentPage(response.data.currentPage || 1);
            setTotalPages(response.data.totalPages || 1);
            setTotalEvents(response.data.totalEvents || 0);
        } catch (error) {
            console.error('Error while loading events:', error);
            setError('Unable to load events. Please try again later.');
            setEvents([]);
            setTotalPages(1);
            setTotalEvents(0);
        } finally {
            setLoading(false);
        }
    }, [typeCode]);

    useEffect(() => {
        fetchEventTypes();
    }, [fetchEventTypes]);

    useEffect(() => {
        setCurrentPage(1);
    }, [typeCode]);

    useEffect(() => {
        fetchEvents(currentPage);
    }, [fetchEvents, currentPage]);

    const filteredEvents = useMemo(() => {
        const normalized = searchTerm.trim().toLowerCase();
        const visibleEvents = normalized
            ? events.filter((event) => (
                event.name?.toLowerCase().includes(normalized) ||
                event.location?.toLowerCase().includes(normalized) ||
                event.description?.toLowerCase().includes(normalized)
            ))
            : events;

        return [...visibleEvents].sort((a, b) => {
            if (sortMode === 'oldest') return new Date(a.date) - new Date(b.date);
            if (sortMode === 'name') return (a.name || '').localeCompare(b.name || '');
            return new Date(b.date) - new Date(a.date);
        });
    }, [events, searchTerm, sortMode]);

    const handlePageChange = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleCategoryChange = (event) => {
        const nextType = event.target.value;
        navigate(nextType ? `/event-types/${nextType}` : '/event-types');
    };

    return (
        <main className="premium-page event-services-page">
            <section
                className="premium-hero services-hero"
                style={{ backgroundImage: `linear-gradient(90deg, rgba(8, 16, 33, 0.84), rgba(8, 16, 33, 0.42)), url(${Conference})` }}
                aria-labelledby="services-page-title"
            >
                <Container>
                    <Row className="align-items-center min-vh-hero">
                        <Col lg={8}>
                            <span className="section-kicker">Event services</span>
                            <h1 id="services-page-title">Production-ready services for every corporate event format.</h1>
                            <p className="hero-copy">
                                Browse event categories, review recent work, and choose the right service path for
                                launches, ceremonies, conferences, activations, and gala programs.
                            </p>
                            <div className="hero-actions">
                                <Button as={Link} to="/booking" className="premium-btn">
                                    Request proposal <FaArrowRight aria-hidden="true" />
                                </Button>
                                <Button as={Link} to="/portfolio" variant="outline-light" className="premium-btn ghost">
                                    See outcomes
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section service-overview-section">
                <Container>
                    <Row className="g-4 align-items-stretch">
                        <Col lg={7}>
                            <div className="feature-split h-100">
                                <img src={ProductLaunch} alt="Product launch event production" />
                                <div>
                                    <span className="section-kicker">Full-service support</span>
                                    <h2>{typeCode ? eventTypeName : 'A complete operating model for event delivery.'}</h2>
                                    <p>
                                        Choose a service category or search recent event examples. Each project can
                                        include planning, design, production, guest flow, media, and post-event reporting.
                                    </p>
                                </div>
                            </div>
                        </Col>
                        <Col lg={5}>
                            <div className="capability-panel h-100">
                                <FaSlidersH aria-hidden="true" />
                                <h3>Service capabilities</h3>
                                {serviceHighlights.map((item) => (
                                    <p key={item}>{item}</p>
                                ))}
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section muted-section">
                <Container>
                    <div className="toolbar-panel">
                        <Row className="g-3 align-items-end">
                            <Col lg={4}>
                                <Form.Label><FaFilter aria-hidden="true" /> Category</Form.Label>
                                <Form.Select value={typeCode || ''} onChange={handleCategoryChange} aria-label="Filter by event category">
                                    <option value="">All event services</option>
                                    {eventTypes.map((type) => (
                                        <option value={type.typeCode} key={type._id}>{type.name}</option>
                                    ))}
                                </Form.Select>
                            </Col>
                            <Col lg={4}>
                                <Form.Label><FaSearch aria-hidden="true" /> Search within results</Form.Label>
                                <Form.Control
                                    type="search"
                                    value={searchTerm}
                                    onChange={(event) => setSearchTerm(event.target.value)}
                                    placeholder="Search by name, venue, or location"
                                />
                            </Col>
                            <Col lg={4}>
                                <Form.Label>Sort</Form.Label>
                                <Form.Select value={sortMode} onChange={(event) => setSortMode(event.target.value)} aria-label="Sort events">
                                    <option value="latest">Newest date first</option>
                                    <option value="oldest">Oldest date first</option>
                                    <option value="name">Name A to Z</option>
                                </Form.Select>
                            </Col>
                        </Row>
                    </div>

                    <div className="section-heading compact mt-5">
                        <span className="section-kicker">{totalEvents} matching records</span>
                        <h2>{typeCode ? `Events in ${eventTypeName}` : 'Explore event service examples'}</h2>
                    </div>

                    {error && (
                        <div className="premium-empty">
                            <p>{error}</p>
                            <Button className="premium-btn" onClick={() => fetchEvents(currentPage)}>Try again</Button>
                        </div>
                    )}

                    {!error && loading && events.length === 0 ? (
                        <div className="loading-panel">
                            <Spinner animation="border" role="status" />
                            <span>Loading event services...</span>
                        </div>
                    ) : !error && filteredEvents.length === 0 ? (
                        <div className="premium-empty">
                            <img src={EventPerformance} alt="" aria-hidden="true" />
                            <h3>No matching services found</h3>
                            <p>Try a broader search or view all event services.</p>
                            <Button className="premium-btn" onClick={() => navigate('/event-types')}>View all services</Button>
                        </div>
                    ) : !error && (
                        <>
                            <Row className="g-4">
                                {filteredEvents.map((event) => (
                                    <Col md={6} lg={4} key={event._id}>
                                        <Card className="premium-card project-card-v2 h-100">
                                            <div className="card-media">
                                                <Card.Img
                                                    src={event.image || EventPerformance}
                                                    alt={event.name}
                                                    onError={(e) => {
                                                        e.currentTarget.src = EventPerformance;
                                                    }}
                                                />
                                                <Badge bg="light" text="dark">{event.eventType?.name || eventTypeName}</Badge>
                                            </div>
                                            <Card.Body>
                                                <Card.Title>{event.name}</Card.Title>
                                                <div className="meta-row">
                                                    <span><FaCalendarAlt aria-hidden="true" /> {event.date ? new Date(event.date).toLocaleDateString('vi-VN') : 'Date pending'}</span>
                                                    <span><FaMapMarkerAlt aria-hidden="true" /> {event.location || 'Location pending'}</span>
                                                </div>
                                                <Card.Text>
                                                    {event.description ? `${event.description.substring(0, 120)}...` : 'A professionally managed EventPro service example.'}
                                                </Card.Text>
                                                <Button as={Link} to={`/portfolio/${event._id}`} className="premium-btn small">
                                                    View details <FaArrowRight aria-hidden="true" />
                                                </Button>
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                ))}
                            </Row>

                            {totalEvents > 0 && (
                                <div className="pagination-row">
                                    <span>Total events: {totalEvents}</span>
                                    <Pagination>
                                        <Pagination.First onClick={() => handlePageChange(1)} disabled={currentPage === 1 || loading} />
                                        <Pagination.Prev onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1 || loading} />
                                        {[...Array(totalPages).keys()].map((page) => (
                                            <Pagination.Item
                                                key={page + 1}
                                                active={page + 1 === currentPage}
                                                onClick={() => handlePageChange(page + 1)}
                                                disabled={loading}
                                            >
                                                {page + 1}
                                            </Pagination.Item>
                                        ))}
                                        <Pagination.Next onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages || loading} />
                                        <Pagination.Last onClick={() => handlePageChange(totalPages)} disabled={currentPage === totalPages || loading} />
                                    </Pagination>
                                </div>
                            )}
                        </>
                    )}
                </Container>
            </section>

            <section className="conversion-section">
                <Container>
                    <Row className="align-items-center g-4">
                        <Col lg={8}>
                            <span className="section-kicker">Need a custom service mix?</span>
                            <h2>We can combine planning, production, guest experience, and media support.</h2>
                            <p>Tell us the event objective and audience profile. We will recommend the right delivery model.</p>
                        </Col>
                        <Col lg={4} className="text-lg-end">
                            <Button as={Link} to="/booking" className="premium-btn light">
                                Book now <FaArrowRight aria-hidden="true" />
                            </Button>
                        </Col>
                    </Row>
                </Container>
            </section>
        </main>
    );
}

export default EventTypes;
