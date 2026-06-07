import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Container, Row, Col, Card, Button, Pagination, Form, Spinner, Badge } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { debounce } from 'lodash';
import { FaArrowRight, FaCalendarAlt, FaChartPie, FaMapMarkerAlt, FaSearch, FaThLarge } from 'react-icons/fa';
import '../../assets/styles/Client.css';
import ProductLaunch from '../../assets/images/product-launch.jpg';
import Conference from '../../assets/images/conference.jpg';
import Groundbreaking from '../../assets/images/groundbreaking.jpg';

function Portfolio() {
    const [events, setEvents] = useState([]);
    const [eventTypes, setEventTypes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalEvents, setTotalEvents] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortMode, setSortMode] = useState('latest');
    const limit = 6;
    const location = useLocation();
    const navigate = useNavigate();

    const queryParams = new URLSearchParams(location.search);
    const typeCode = queryParams.get('type');

    useEffect(() => {
        const fetchTypes = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/event-types/public', { timeout: 5000 });
                setEventTypes(Array.isArray(response.data.eventTypes) ? response.data.eventTypes : []);
            } catch (error) {
                console.error('Error while loading event types:', error);
                setEventTypes([]);
            }
        };
        fetchTypes();
    }, []);

    const fetchEvents = useCallback(async (page = 1, typeCodeParam = typeCode, search = '') => {
        setLoading(true);
        try {
            let url = `http://localhost:5000/api/events/public?page=${page}&limit=${limit}`;
            if (typeCodeParam) url += `&typeCode=${typeCodeParam}`;
            if (search) url += `&search=${encodeURIComponent(search)}`;

            const response = await axios.get(url, { timeout: 5000 });
            const eventsData = Array.isArray(response.data.events) ? response.data.events : [];
            setEvents(eventsData);
            setCurrentPage(response.data.currentPage || 1);
            setTotalPages(response.data.totalPages || 1);
            setTotalEvents(response.data.totalEvents || 0);
        } catch (error) {
            console.error('Error while loading events:', error);
            setEvents([]);
            setTotalPages(1);
            setTotalEvents(0);
        } finally {
            setLoading(false);
        }
    }, [typeCode]);

    const debouncedFetchEvents = useMemo(() =>
        debounce((page, activeType, search) => fetchEvents(page, activeType, search), 300),
        [fetchEvents]
    );

    useEffect(() => {
        debouncedFetchEvents(currentPage, typeCode, searchTerm);
        return () => debouncedFetchEvents.cancel();
    }, [currentPage, typeCode, searchTerm, debouncedFetchEvents]);

    const sortedEvents = useMemo(() => {
        return [...events].sort((a, b) => {
            if (sortMode === 'oldest') return new Date(a.date) - new Date(b.date);
            if (sortMode === 'name') return (a.name || '').localeCompare(b.name || '');
            return new Date(b.date) - new Date(a.date);
        });
    }, [events, sortMode]);

    const activeTypeName = useMemo(() => {
        if (!typeCode) return 'All project categories';
        return eventTypes.find((type) => type.typeCode === typeCode)?.name || typeCode;
    }, [eventTypes, typeCode]);

    const handleViewAllEvents = () => {
        navigate('/portfolio');
        setCurrentPage(1);
        setSearchTerm('');
        fetchEvents(1, null, '');
    };

    const handlePageChange = useCallback((pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [totalPages]);

    const handleSearch = useCallback((e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
    }, []);

    const handleTypeChange = (event) => {
        const nextType = event.target.value;
        setCurrentPage(1);
        navigate(nextType ? `/portfolio?type=${nextType}` : '/portfolio');
    };

    return (
        <main className="premium-page portfolio-page">
            <section
                className="premium-hero portfolio-hero-v2"
                style={{ backgroundImage: `linear-gradient(90deg, rgba(8, 16, 33, 0.86), rgba(8, 16, 33, 0.4)), url(${ProductLaunch})` }}
                aria-labelledby="portfolio-title"
            >
                <Container>
                    <Row className="align-items-center min-vh-hero">
                        <Col lg={8}>
                            <span className="section-kicker">Projects and case studies</span>
                            <h1 id="portfolio-title">A portfolio of polished launches, ceremonies, and corporate experiences.</h1>
                            <p className="hero-copy">
                                Search completed events, compare categories, and see how EventPro converts ideas into
                                organized, high-impact production moments.
                            </p>
                            <div className="hero-actions">
                                <Button as={Link} to="/booking" className="premium-btn">
                                    Plan a similar event <FaArrowRight aria-hidden="true" />
                                </Button>
                                <Button as={Link} to="/event-types" variant="outline-light" className="premium-btn ghost">
                                    Browse services
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-band stat-band">
                <Container>
                    <Row className="g-3">
                        <Col xs={6} lg={3}><div className="stat-card"><strong>{totalEvents || '0'}</strong><span>Projects in view</span></div></Col>
                        <Col xs={6} lg={3}><div className="stat-card"><strong>{eventTypes.length || '0'}</strong><span>Service categories</span></div></Col>
                        <Col xs={6} lg={3}><div className="stat-card"><strong>6</strong><span>Displayed per page</span></div></Col>
                        <Col xs={6} lg={3}><div className="stat-card"><strong>24h</strong><span>Inquiry response target</span></div></Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section muted-section">
                <Container>
                    <div className="toolbar-panel">
                        <Row className="g-3 align-items-end">
                            <Col lg={4}>
                                <Form.Label><FaSearch aria-hidden="true" /> Search projects</Form.Label>
                                <Form.Control
                                    type="search"
                                    placeholder="Search by event, client, or location"
                                    value={searchTerm}
                                    onChange={handleSearch}
                                    aria-label="Search projects"
                                />
                            </Col>
                            <Col lg={4}>
                                <Form.Label><FaThLarge aria-hidden="true" /> Category</Form.Label>
                                <Form.Select value={typeCode || ''} onChange={handleTypeChange} aria-label="Filter projects by category">
                                    <option value="">All categories</option>
                                    {eventTypes.map((type) => (
                                        <option key={type._id} value={type.typeCode}>{type.name}</option>
                                    ))}
                                </Form.Select>
                            </Col>
                            <Col lg={4}>
                                <Form.Label><FaChartPie aria-hidden="true" /> Sort</Form.Label>
                                <Form.Select value={sortMode} onChange={(e) => setSortMode(e.target.value)} aria-label="Sort projects">
                                    <option value="latest">Newest first</option>
                                    <option value="oldest">Oldest first</option>
                                    <option value="name">Project name A to Z</option>
                                </Form.Select>
                            </Col>
                        </Row>
                    </div>

                    <div className="section-heading compact mt-5">
                        <span className="section-kicker">{activeTypeName}</span>
                        <h2>Featured event outcomes</h2>
                    </div>

                    <Row className="g-4 fade-in">
                        {loading && events.length === 0 ? (
                            <Col>
                                <div className="loading-panel">
                                    <Spinner animation="border" role="status" />
                                    <span>Loading projects...</span>
                                </div>
                            </Col>
                        ) : sortedEvents.length > 0 ? (
                            sortedEvents.map((event) => (
                                <Col md={6} lg={4} key={event._id}>
                                    <Card className="premium-card project-card-v2 h-100">
                                        <div className="card-media">
                                            <Card.Img
                                                src={event.image || Groundbreaking}
                                                alt={event.name}
                                                onError={(e) => {
                                                    e.currentTarget.src = Groundbreaking;
                                                }}
                                            />
                                            <Badge bg="light" text="dark">{event.eventType?.name || 'EventPro'}</Badge>
                                        </div>
                                        <Card.Body>
                                            <Card.Title>{event.name}</Card.Title>
                                            <div className="meta-row">
                                                <span><FaCalendarAlt aria-hidden="true" /> {event.date ? new Date(event.date).toLocaleDateString('vi-VN') : 'Date pending'}</span>
                                                <span><FaMapMarkerAlt aria-hidden="true" /> {event.location || 'Location pending'}</span>
                                            </div>
                                            <Card.Text>
                                                {event.description ? `${event.description.substring(0, 130)}...` : 'A premium EventPro production delivered with planning and live operation discipline.'}
                                            </Card.Text>
                                            <Button as={Link} to={`/portfolio/${event._id}`} className="premium-btn small">
                                                View case study <FaArrowRight aria-hidden="true" />
                                            </Button>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))
                        ) : (
                            <Col>
                                <div className="premium-empty">
                                    <img src={Conference} alt="" aria-hidden="true" />
                                    <h3>No projects found</h3>
                                    <p>{searchTerm ? 'Try another keyword or remove filters.' : 'There are currently no projects in this category.'}</p>
                                    <Button className="premium-btn" onClick={handleViewAllEvents}>
                                        View all projects
                                    </Button>
                                </div>
                            </Col>
                        )}
                    </Row>

                    {totalEvents > 0 && (
                        <div className="pagination-row">
                            <span>Total projects: {totalEvents}</span>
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
                </Container>
            </section>

            <section className="premium-section">
                <Container>
                    <Row className="g-4 align-items-stretch">
                        <Col lg={4}>
                            <div className="value-card large">
                                <span className="section-kicker">Case-study method</span>
                                <h3>Every project is reviewed across strategy, guest flow, and execution quality.</h3>
                            </div>
                        </Col>
                        {['Brief alignment', 'Production readiness', 'Audience experience', 'Post-event learning'].map((item) => (
                            <Col md={6} lg={2} key={item}>
                                <div className="process-step small">
                                    <strong>{item}</strong>
                                </div>
                            </Col>
                        ))}
                    </Row>
                </Container>
            </section>

            <section className="conversion-section">
                <Container>
                    <Row className="align-items-center g-4">
                        <Col lg={8}>
                            <span className="section-kicker">Inspired by a project?</span>
                            <h2>Use our portfolio as a starting point for your own event plan.</h2>
                            <p>We can adapt scale, guest journey, production style, and budget to match your event goals.</p>
                        </Col>
                        <Col lg={4} className="text-lg-end">
                            <Button as={Link} to="/booking" className="premium-btn light">
                                Request a proposal <FaArrowRight aria-hidden="true" />
                            </Button>
                        </Col>
                    </Row>
                </Container>
            </section>
        </main>
    );
}

export default Portfolio;
