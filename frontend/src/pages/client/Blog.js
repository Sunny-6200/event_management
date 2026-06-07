import React, { useState, useEffect, useMemo } from 'react';
import { Container, Row, Col, Card, Button, Pagination, Form, Badge, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaArrowRight, FaBell, FaCalendarAlt, FaEnvelope, FaSearch, FaTag } from 'react-icons/fa';
import '../../assets/styles/Client.css';
import Conference from '../../assets/images/conference.jpg';
import EventPerformance from '../../assets/images/event-performance.jpg';

const stripHtml = (html) => {
    if (!html) return '';
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
};

const categories = ['News', 'Huong dan', 'Event', 'Khac'];

function Blog() {
    const [blogPosts, setBlogPosts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('');
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    useEffect(() => {
        const fetchBlogs = async (page = 1) => {
            setLoading(true);
            setError(null);
            try {
                const response = await axios.get('http://localhost:5000/api/blogs/public', {
                    params: {
                        page,
                        limit: 7,
                        category: category || undefined,
                        search: searchTerm || undefined,
                    },
                    timeout: 5000,
                });
                setBlogPosts(Array.isArray(response.data.blogs) ? response.data.blogs : []);
                setCurrentPage(response.data.currentPage || 1);
                setTotalPages(response.data.totalPages || 1);
            } catch (error) {
                console.error('Error while loading blog posts:', error);
                setError('Unable to load news. Please try again later.');
                setBlogPosts([]);
                setTotalPages(1);
            } finally {
                setLoading(false);
            }
        };

        fetchBlogs(currentPage);
    }, [currentPage, category, searchTerm]);

    const featuredPost = blogPosts[0];
    const secondaryPosts = useMemo(() => blogPosts.slice(1), [blogPosts]);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleCategory = (nextCategory) => {
        setCategory(nextCategory);
        setCurrentPage(1);
    };

    const handleNewsletterSubmit = (event) => {
        event.preventDefault();
        if (email.trim()) {
            setSubscribed(true);
            setEmail('');
        }
    };

    const renderPostCard = (post) => {
        const plainTextContent = stripHtml(post.content);
        const excerpt = plainTextContent.length > 120
            ? `${plainTextContent.substring(0, 120)}...`
            : plainTextContent || 'EventPro insight for better planning and production decisions.';

        return (
            <Card className="premium-card blog-card-v2 h-100">
                <div className="card-media">
                    <Card.Img
                        src={post.image ? `http://localhost:5000${post.image}` : EventPerformance}
                        alt={post.title}
                        onError={(e) => {
                            e.currentTarget.src = EventPerformance;
                        }}
                    />
                    <Badge bg="light" text="dark"><FaTag aria-hidden="true" /> {post.category || 'News'}</Badge>
                </div>
                <Card.Body>
                    <Card.Title>{post.title}</Card.Title>
                    <div className="meta-row">
                        <span><FaCalendarAlt aria-hidden="true" /> {post.createdAt ? new Date(post.createdAt).toLocaleDateString('vi-VN') : 'Recently'}</span>
                    </div>
                    <Card.Text>{excerpt}</Card.Text>
                    <Button as={Link} to={`/blog/${post._id}`} className="premium-btn small">
                        Read article <FaArrowRight aria-hidden="true" />
                    </Button>
                </Card.Body>
            </Card>
        );
    };

    return (
        <main className="premium-page blog-page">
            <section
                className="premium-hero news-hero"
                style={{ backgroundImage: `linear-gradient(90deg, rgba(8, 16, 33, 0.86), rgba(8, 16, 33, 0.42)), url(${Conference})` }}
                aria-labelledby="news-title"
            >
                <Container>
                    <Row className="align-items-center min-vh-hero">
                        <Col lg={8}>
                            <span className="section-kicker">News and insights</span>
                            <h1 id="news-title">Event strategy, production thinking, and company updates.</h1>
                            <p className="hero-copy">
                                Read practical insights on event planning, guest experience, launches, corporate
                                ceremonies, and behind-the-scenes production decisions.
                            </p>
                            <div className="hero-actions">
                                <Button as={Link} to="/booking" className="premium-btn">
                                    Discuss your event <FaArrowRight aria-hidden="true" />
                                </Button>
                                <Button as={Link} to="/event-types" variant="outline-light" className="premium-btn ghost">
                                    Browse services
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="premium-section muted-section">
                <Container>
                    <div className="toolbar-panel">
                        <Row className="g-3 align-items-end">
                            <Col lg={5}>
                                <Form.Label><FaSearch aria-hidden="true" /> Search news</Form.Label>
                                <Form.Control
                                    type="search"
                                    placeholder="Search articles, tips, and event updates"
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                            </Col>
                            <Col lg={4}>
                                <Form.Label><FaTag aria-hidden="true" /> Category</Form.Label>
                                <Form.Select
                                    value={category}
                                    onChange={(e) => handleCategory(e.target.value)}
                                    aria-label="Filter news by category"
                                >
                                    <option value="">All categories</option>
                                    {categories.map((item) => (
                                        <option value={item} key={item}>{item}</option>
                                    ))}
                                </Form.Select>
                            </Col>
                            <Col lg={3}>
                                <Button className="premium-btn w-100" as={Link} to="/booking">
                                    Book consult
                                </Button>
                            </Col>
                        </Row>
                    </div>

                    <div className="chip-row" aria-label="Popular categories">
                        <button className={!category ? 'active' : ''} onClick={() => handleCategory('')}>All</button>
                        {categories.map((item) => (
                            <button key={item} className={category === item ? 'active' : ''} onClick={() => handleCategory(item)}>
                                {item}
                            </button>
                        ))}
                    </div>

                    {error && <div className="premium-empty"><p>{error}</p></div>}

                    {loading ? (
                        <Row className="g-4 mt-2">
                            {[...Array(6)].map((_, index) => (
                                <Col md={6} lg={4} key={index}>
                                    <Card className="premium-card skeleton-card">
                                        <div className="skeleton-image" />
                                        <Card.Body>
                                            <div className="skeleton-title" />
                                            <div className="skeleton-text" />
                                            <div className="skeleton-text short" />
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    ) : !error && blogPosts.length === 0 ? (
                        <div className="premium-empty">
                            <img src={EventPerformance} alt="" aria-hidden="true" />
                            <h3>No articles found</h3>
                            <p>Try a different keyword or category.</p>
                        </div>
                    ) : !error && (
                        <>
                            {featuredPost && (
                                <Card className="featured-article premium-card">
                                    <Row className="g-0 align-items-stretch">
                                        <Col lg={6}>
                                            <img
                                                src={featuredPost.image ? `http://localhost:5000${featuredPost.image}` : Conference}
                                                alt={featuredPost.title}
                                                onError={(e) => {
                                                    e.currentTarget.src = Conference;
                                                }}
                                            />
                                        </Col>
                                        <Col lg={6}>
                                            <Card.Body>
                                                <span className="section-kicker">Featured insight</span>
                                                <Card.Title>{featuredPost.title}</Card.Title>
                                                <Card.Text>
                                                    {stripHtml(featuredPost.content).substring(0, 220) || 'A practical EventPro update for better event planning.'}...
                                                </Card.Text>
                                                <Button as={Link} to={`/blog/${featuredPost._id}`} className="premium-btn">
                                                    Read featured article <FaArrowRight aria-hidden="true" />
                                                </Button>
                                            </Card.Body>
                                        </Col>
                                    </Row>
                                </Card>
                            )}

                            <Row className="g-4 mt-2">
                                {secondaryPosts.map((post) => (
                                    <Col md={6} lg={4} key={post._id}>
                                        {renderPostCard(post)}
                                    </Col>
                                ))}
                            </Row>

                            {totalPages > 1 && (
                                <div className="pagination-row">
                                    <span>Page {currentPage} of {totalPages}</span>
                                    <Pagination className="blog-pagination">
                                        <Pagination.Prev onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} />
                                        {[...Array(totalPages).keys()].map((page) => (
                                            <Pagination.Item
                                                key={page + 1}
                                                active={page + 1 === currentPage}
                                                onClick={() => handlePageChange(page + 1)}
                                            >
                                                {page + 1}
                                            </Pagination.Item>
                                        ))}
                                        <Pagination.Next onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} />
                                    </Pagination>
                                </div>
                            )}
                        </>
                    )}
                </Container>
            </section>

            <section className="premium-section">
                <Container>
                    <Row className="g-4 align-items-center">
                        <Col lg={6}>
                            <span className="section-kicker">Stay informed</span>
                            <h2>Get planning insights before your next event brief.</h2>
                            <p className="section-copy">
                                Subscribe for practical event planning notes, production checklists, and EventPro updates.
                            </p>
                        </Col>
                        <Col lg={6}>
                            <form className="newsletter-panel" onSubmit={handleNewsletterSubmit}>
                                <InputGroup>
                                    <InputGroup.Text><FaEnvelope aria-hidden="true" /></InputGroup.Text>
                                    <Form.Control
                                        type="email"
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        placeholder="Work email"
                                        aria-label="Work email"
                                        required
                                    />
                                    <Button type="submit" className="premium-btn">
                                        Subscribe <FaBell aria-hidden="true" />
                                    </Button>
                                </InputGroup>
                                {subscribed && <p className="form-success">Thanks. You are on the EventPro insight list.</p>}
                            </form>
                        </Col>
                    </Row>
                </Container>
            </section>

            <section className="conversion-section">
                <Container>
                    <Row className="align-items-center g-4">
                        <Col lg={8}>
                            <span className="section-kicker">Turn insight into action</span>
                            <h2>Use our latest thinking to shape your event brief.</h2>
                            <p>EventPro can help convert strategy, content, and guest needs into a workable event plan.</p>
                        </Col>
                        <Col lg={4} className="text-lg-end">
                            <Button as={Link} to="/booking" className="premium-btn light">
                                Start booking <FaArrowRight aria-hidden="true" />
                            </Button>
                        </Col>
                    </Row>
                </Container>
            </section>
        </main>
    );
}

export default Blog;
