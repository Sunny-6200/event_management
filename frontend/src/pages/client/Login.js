import React, { useMemo, useState } from 'react';
import { Container, Row, Col, Form, Button, Tabs, Tab, Alert, InputGroup, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import {
    FaArrowRight,
    FaCalendarCheck,
    FaCheckCircle,
    FaEnvelope,
    FaEye,
    FaEyeSlash,
    FaLock,
    FaMapMarkerAlt,
    FaPhoneAlt,
    FaShieldAlt,
    FaUser,
    FaUserPlus,
} from 'react-icons/fa';
import 'react-toastify/dist/ReactToastify.css';
import '../../assets/styles/Client.css';
import Conference from '../../assets/images/conference.jpg';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[\d\s().-]{7,20}$/;

const authMessageMap = {
    'Username phai co it nhat 3 ky tu': 'Username must be at least 3 characters.',
    'Phone Number khong hop le': 'Please enter a valid phone number.',
    'Username da ton tai': 'Username already exists.',
    'Login that bai': 'Login failed. Please try again.',
    'Sign Up that bai': 'Sign up failed. Please try again.',
};

const getEnglishAuthMessage = (message, fallback) => {
    if (!message) return fallback;
    return authMessageMap[message] || message;
};

function Login() {
    const [activeTab, setActiveTab] = useState('login');
    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [signupData, setSignupData] = useState({
        username: '',
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        address: '',
    });
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showSignupPassword, setShowSignupPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const signupProgress = useMemo(() => {
        const requiredFields = ['username', 'fullName', 'email', 'password', 'confirmPassword'];
        const completed = requiredFields.filter((field) => signupData[field]).length;
        return Math.round((completed / requiredFields.length) * 100);
    }, [signupData]);

    const setAuthSession = (token, user) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
    };

    const routeUser = (user) => {
        if (user.role === 'admin') {
            navigate('/admin/dashboard');
        } else if (user.role === 'staff') {
            navigate('/staff/dashboard');
        } else {
            navigate('/account');
        }
    };

    const validateLogin = () => {
        if (!loginData.email || !emailPattern.test(loginData.email)) {
            return 'Please enter a valid email address.';
        }
        if (!loginData.password || loginData.password.length < 6) {
            return 'Password must be at least 6 characters.';
        }
        return '';
    };

    const validateSignup = () => {
        if (!signupData.username || signupData.username.length < 3) {
            return 'Username must be at least 3 characters.';
        }
        if (!signupData.fullName || signupData.fullName.length < 3) {
            return 'Full name must be at least 3 characters.';
        }
        if (!signupData.email || !emailPattern.test(signupData.email)) {
            return 'Please enter a valid email address.';
        }
        if (!signupData.password || signupData.password.length < 6) {
            return 'Password must be at least 6 characters.';
        }
        if (signupData.password !== signupData.confirmPassword) {
            return 'Password confirmation does not match.';
        }
        if (signupData.phone && !phonePattern.test(signupData.phone.trim())) {
            return 'Please enter a valid phone number.';
        }
        return '';
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        const validationError = validateLogin();
        setError('');

        if (validationError) {
            setError(validationError);
            toast.error(validationError);
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/api/auth/login', loginData);
            const { token, user } = response.data;
            setAuthSession(token, user);
            toast.success('Login successful.');
            routeUser(user);
        } catch (error) {
            const message = getEnglishAuthMessage(
                error.response?.data?.message,
                'Login failed. Please try again.'
            );
            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    const handleSignupSubmit = async (e) => {
        e.preventDefault();
        const validationError = validateSignup();
        setError('');

        if (validationError) {
            setError(validationError);
            toast.error(validationError);
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/api/auth/register', signupData);
            const { token, user } = response.data;
            setAuthSession(token, user);
            toast.success('Account created successfully.');
            navigate('/account');
        } catch (error) {
            const message = getEnglishAuthMessage(
                error.response?.data?.message,
                'Sign up failed. Please try again.'
            );
            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    const passwordToggle = (visible, onClick, label) => (
        <Button
            type="button"
            variant="outline-secondary"
            className="password-toggle"
            onClick={onClick}
            aria-label={label}
        >
            {visible ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
        </Button>
    );

    return (
        <main className="premium-page auth-page">
            <ToastContainer position="top-right" />
            <section
                className="auth-section"
                style={{ backgroundImage: `linear-gradient(90deg, rgba(8, 16, 33, 0.9), rgba(8, 16, 33, 0.54)), url(${Conference})` }}
                aria-labelledby="auth-title"
            >
                <Container>
                    <Row className="align-items-center g-5">
                        <Col lg={5}>
                            <div className="auth-copy">
                                <span className="section-kicker">Client access</span>
                                <h1 id="auth-title">Manage bookings and event requests in one secure place.</h1>
                                <p>
                                    Sign in to view your EventPro account, track booking requests, and keep your
                                    event planning details organized.
                                </p>
                                <div className="auth-benefits">
                                    <p><FaShieldAlt aria-hidden="true" /> Secure customer and admin routing</p>
                                    <p><FaCalendarCheck aria-hidden="true" /> Faster booking follow-up</p>
                                    <p><FaCheckCircle aria-hidden="true" /> Professional event planning records</p>
                                </div>
                                <Button as={Link} to="/booking" className="premium-btn light">
                                    Book an event <FaArrowRight aria-hidden="true" />
                                </Button>
                            </div>
                        </Col>
                        <Col lg={7}>
                            <div className="auth-panel">
                                <div className="auth-panel-header">
                                    <div>
                                        <span className="section-kicker">{activeTab === 'login' ? 'Welcome back' : 'Create account'}</span>
                                        <h2>{activeTab === 'login' ? 'Sign in to EventPro' : 'Join EventPro as a client'}</h2>
                                    </div>
                                    {activeTab === 'signup' && (
                                        <div className="progress-badge">{signupProgress}%</div>
                                    )}
                                </div>

                                {error && <Alert variant="danger" className="auth-alert">{error}</Alert>}

                                <Tabs
                                    activeKey={activeTab}
                                    onSelect={(key) => {
                                        setActiveTab(key || 'login');
                                        setError('');
                                    }}
                                    id="auth-tabs"
                                    className="auth-tabs"
                                    fill
                                >
                                    <Tab eventKey="login" title={<span><FaLock aria-hidden="true" /> Login</span>}>
                                        <Form onSubmit={handleLoginSubmit} className="auth-form">
                                            <Form.Group className="mb-3" controlId="loginEmail">
                                                <Form.Label>Email address</Form.Label>
                                                <InputGroup>
                                                    <InputGroup.Text><FaEnvelope aria-hidden="true" /></InputGroup.Text>
                                                    <Form.Control
                                                        type="email"
                                                        placeholder="name@company.com"
                                                        value={loginData.email}
                                                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                                                        required
                                                        autoComplete="email"
                                                        disabled={loading}
                                                    />
                                                </InputGroup>
                                            </Form.Group>

                                            <Form.Group className="mb-3" controlId="loginPassword">
                                                <Form.Label>Password</Form.Label>
                                                <InputGroup>
                                                    <InputGroup.Text><FaLock aria-hidden="true" /></InputGroup.Text>
                                                    <Form.Control
                                                        type={showLoginPassword ? 'text' : 'password'}
                                                        placeholder="Enter password"
                                                        value={loginData.password}
                                                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                                        required
                                                        autoComplete="current-password"
                                                        disabled={loading}
                                                    />
                                                    {passwordToggle(showLoginPassword, () => setShowLoginPassword((value) => !value), 'Toggle login password visibility')}
                                                </InputGroup>
                                            </Form.Group>

                                            <div className="auth-form-row">
                                                <Form.Check type="checkbox" label="Remember this device" />
                                                <Link to="/contact">Need help?</Link>
                                            </div>

                                            <Button type="submit" className="premium-btn submit-btn" disabled={loading}>
                                                {loading && activeTab === 'login' ? (
                                                    <>
                                                        <Spinner as="span" animation="border" size="sm" aria-hidden="true" />
                                                        Signing in
                                                    </>
                                                ) : (
                                                    <>
                                                        Login <FaArrowRight aria-hidden="true" />
                                                    </>
                                                )}
                                            </Button>
                                        </Form>
                                    </Tab>

                                    <Tab eventKey="signup" title={<span><FaUserPlus aria-hidden="true" /> Sign up</span>}>
                                        <Form onSubmit={handleSignupSubmit} className="auth-form">
                                            <Row className="g-3">
                                                <Col md={6}>
                                                    <Form.Group controlId="signupUsername">
                                                        <Form.Label>Username</Form.Label>
                                                        <InputGroup>
                                                            <InputGroup.Text><FaUser aria-hidden="true" /></InputGroup.Text>
                                                            <Form.Control
                                                                type="text"
                                                                placeholder="username"
                                                                value={signupData.username}
                                                                onChange={(e) => setSignupData({ ...signupData, username: e.target.value })}
                                                                required
                                                                autoComplete="username"
                                                                disabled={loading}
                                                            />
                                                        </InputGroup>
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group controlId="signupFullName">
                                                        <Form.Label>Full name</Form.Label>
                                                        <InputGroup>
                                                            <InputGroup.Text><FaUser aria-hidden="true" /></InputGroup.Text>
                                                            <Form.Control
                                                                type="text"
                                                                placeholder="Full name"
                                                                value={signupData.fullName}
                                                                onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })}
                                                                required
                                                                autoComplete="name"
                                                                disabled={loading}
                                                            />
                                                        </InputGroup>
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group controlId="signupEmail">
                                                        <Form.Label>Email address</Form.Label>
                                                        <InputGroup>
                                                            <InputGroup.Text><FaEnvelope aria-hidden="true" /></InputGroup.Text>
                                                            <Form.Control
                                                                type="email"
                                                                placeholder="name@company.com"
                                                                value={signupData.email}
                                                                onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                                                                required
                                                                autoComplete="email"
                                                                disabled={loading}
                                                            />
                                                        </InputGroup>
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group controlId="signupPhone">
                                                        <Form.Label>Phone</Form.Label>
                                                        <InputGroup>
                                                            <InputGroup.Text><FaPhoneAlt aria-hidden="true" /></InputGroup.Text>
                                                            <Form.Control
                                                                type="tel"
                                                                placeholder="Optional"
                                                                value={signupData.phone}
                                                                onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                                                                autoComplete="tel"
                                                                disabled={loading}
                                                            />
                                                        </InputGroup>
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group controlId="signupPassword">
                                                        <Form.Label>Password</Form.Label>
                                                        <InputGroup>
                                                            <InputGroup.Text><FaLock aria-hidden="true" /></InputGroup.Text>
                                                            <Form.Control
                                                                type={showSignupPassword ? 'text' : 'password'}
                                                                placeholder="Minimum 6 characters"
                                                                value={signupData.password}
                                                                onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                                                                required
                                                                autoComplete="new-password"
                                                                disabled={loading}
                                                            />
                                                            {passwordToggle(showSignupPassword, () => setShowSignupPassword((value) => !value), 'Toggle signup password visibility')}
                                                        </InputGroup>
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group controlId="signupConfirmPassword">
                                                        <Form.Label>Confirm password</Form.Label>
                                                        <InputGroup>
                                                            <InputGroup.Text><FaLock aria-hidden="true" /></InputGroup.Text>
                                                            <Form.Control
                                                                type={showConfirmPassword ? 'text' : 'password'}
                                                                placeholder="Repeat password"
                                                                value={signupData.confirmPassword}
                                                                onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                                                                required
                                                                autoComplete="new-password"
                                                                disabled={loading}
                                                            />
                                                            {passwordToggle(showConfirmPassword, () => setShowConfirmPassword((value) => !value), 'Toggle confirm password visibility')}
                                                        </InputGroup>
                                                    </Form.Group>
                                                </Col>
                                                <Col xs={12}>
                                                    <Form.Group controlId="signupAddress">
                                                        <Form.Label>Address</Form.Label>
                                                        <InputGroup>
                                                            <InputGroup.Text><FaMapMarkerAlt aria-hidden="true" /></InputGroup.Text>
                                                            <Form.Control
                                                                type="text"
                                                                placeholder="Optional company or billing address"
                                                                value={signupData.address}
                                                                onChange={(e) => setSignupData({ ...signupData, address: e.target.value })}
                                                                autoComplete="street-address"
                                                                disabled={loading}
                                                            />
                                                        </InputGroup>
                                                    </Form.Group>
                                                </Col>
                                            </Row>

                                            <Button type="submit" className="premium-btn submit-btn" disabled={loading}>
                                                {loading && activeTab === 'signup' ? (
                                                    <>
                                                        <Spinner as="span" animation="border" size="sm" aria-hidden="true" />
                                                        Creating account
                                                    </>
                                                ) : (
                                                    <>
                                                        Create account <FaArrowRight aria-hidden="true" />
                                                    </>
                                                )}
                                            </Button>
                                        </Form>
                                    </Tab>
                                </Tabs>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>
        </main>
    );
}

export default Login;
