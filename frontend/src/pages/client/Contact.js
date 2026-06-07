// frontend/src/pages/client/Contact.js
import React, { useState } from 'react';
import { Container, Form, Button, Alert } from 'react-bootstrap';
import axios from 'axios';
import '../../assets/styles/Contact.css';

function Contact() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: '',
    });
    const [status, setStatus] = useState(null); // null, 'success', 'error'
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/contacts', formData);
            setStatus('success');
            setFormData({ name: '', email: '', message: '' }); // Reset form
            setErrorMessage('');
        } catch (error) {
            setStatus('error');
            setErrorMessage(error.response?.data?.message || 'Co loi xay ra, vui long thu lai!');
        }
    };

    return (
        <Container className="mt-5 contact-container">
            <h2 className="text-center mb-4">GUI THONG TIN LIEN HE</h2>
            {status === 'success' && (
                <Alert variant="success" onClose={() => setStatus(null)} dismissible>
                    Message sent successfully! We will reply as soon as possible.
                </Alert>
            )}
            {status === 'error' && (
                <Alert variant="danger" onClose={() => setStatus(null)} dismissible>
                    {errorMessage}
                </Alert>
            )}
            <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Nhap ho va ten"
                        required
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Nhap email"
                        required
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Tin nhan</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={3}
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Nhap tin nhan cua ban"
                        required
                    />
                </Form.Group>
                <Button variant="primary" type="submit">
                    Send Message
                </Button>
            </Form>
        </Container>
    );
}

export default Contact;