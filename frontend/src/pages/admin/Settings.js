import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Row, Col, Image } from 'react-bootstrap';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function AdminSettings() {
    const [settings, setSettings] = useState({
        siteName: '',
        contactEmail: '',
        contactPhone: '',
        logo: '',
    });
    const [logoFile, setLogoFile] = useState(null);
    const [error, setError] = useState('');

    // Load settings from the API
    const fetchSettings = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please log in to view settings');
                return;
            }

            const response = await axios.get('http://localhost:5000/api/settings', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setSettings(response.data);
        } catch (error) {
            console.error('Error while loading settings:', error);
            toast.error(error.response?.data?.message || 'Failed to load settings');
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    // Handle logo upload
    const handleLogoChange = (e) => {
        setLogoFile(e.target.files[0]);
    };

    // Handle saving settings
    const handleSave = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please log in to save settings');
                return;
            }

            const formData = new FormData();
            formData.append('siteName', settings.siteName);
            formData.append('contactEmail', settings.contactEmail);
            formData.append('contactPhone', settings.contactPhone);
            if (logoFile) {
                formData.append('logo', logoFile);
            }

            const response = await axios.put('http://localhost:5000/api/settings', formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });

            setSettings(response.data);
            setLogoFile(null); // Reset file sau khi upload
            toast.success('Settings da duoc luu!');
        } catch (error) {
            console.error('Error while saving settings:', error);
            setError(error.response?.data?.message || 'Save Settings that bai');
            toast.error(error.response?.data?.message || 'Save Settings that bai');
        }
    };

    return (
        <Container>
            <ToastContainer />
            <h2 className="mb-4">Settings</h2>
            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}
            <Form className="admin-form">
                <Form.Group className="mb-3">
                    <Form.Label>Website Name</Form.Label>
                    <Form.Control
                        type="text"
                        value={settings.siteName}
                        onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Contact Email</Form.Label>
                    <Form.Control
                        type="email"
                        value={settings.contactEmail}
                        onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Phone Number</Form.Label>
                    <Form.Control
                        type="text"
                        value={settings.contactPhone}
                        onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Logo</Form.Label>
                    {settings.logo && (
                        <Row className="mb-2">
                            <Col md={3}>
                                <Image src={settings.logo} alt="Logo" fluid thumbnail />
                            </Col>
                        </Row>
                    )}
                    <Form.Control
                        type="file"
                        accept="image/jpeg,image/jpg,image/png"
                        onChange={handleLogoChange}
                    />
                </Form.Group>
                <Button variant="primary" onClick={handleSave}>
                    Save Settings
                </Button>
            </Form>
        </Container>
    );
}

export default AdminSettings;