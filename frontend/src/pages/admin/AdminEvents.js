// frontend/src/pages/admin/AdminEvents.js
import React, { useEffect, useState, useRef } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Modal, Pagination, OverlayTrigger, Tooltip, Dropdown } from 'react-bootstrap';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaEdit, FaTrash } from 'react-icons/fa';
import '../../assets/styles/Admin.css';

function AdminEvents() {
    const [events, setEvents] = useState([]);
    const [eventTypes, setEventTypes] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        eventType: '',
        date: '',
        location: '',
        description: '',
        status: 'Pending',
        image: null,
    });
    const [editFormData, setEditFormData] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalEvents, setTotalEvents] = useState(0);
    const limit = 3;

    const fetchEvents = async (page = 1) => {
        try {
            const response = await axios.get(
                `/api/events?page=${page}&limit=${limit}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                }
            );
            console.log('Events data:', response.data);
            setEvents(response.data.events || []);
            setCurrentPage(response.data.currentPage || 1);
            setTotalPages(response.data.totalPages || 1);
            setTotalEvents(response.data.totalEvents || 0);
        } catch (error) {
            console.error('Error while loading events:', error);
            toast.error('Failed to load events');
            setEvents([]);
        }
    };

    const fetchEventTypes = async () => {
        try {
            const response = await axios.get('/api/event-types', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
            });
            console.log('Event types data:', response.data);
            setEventTypes(response.data.eventTypes || []);
        } catch (error) {
            console.error('Error while loading event types:', error);
            toast.error('Failed to load event types');
            setEventTypes([]);
        }
    };

    useEffect(() => {
        fetchEvents(currentPage);
        fetchEventTypes();
    }, [currentPage]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('eventType', formData.eventType);
            data.append('date', formData.date);
            data.append('location', formData.location);
            data.append('description', formData.description);
            data.append('status', formData.status);
            if (formData.image) {
                console.log('Uploading image:', formData.image);
                data.append('image', formData.image);
            } else {
                console.log('No image selected');
            }

            const response = await axios.post('/api/events', data, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'multipart/form-data',
                },
            });
            setEvents([...events, response.data]);
            setFormData({ name: '', eventType: '', date: '', location: '', description: '', status: 'Pending', image: null });
            fileInputRef.current.value = '';
            toast.success('Event added successfully!');
            fetchEvents(currentPage);
        } catch (error) {
            console.error('Error while them su kien:', error);
            setError(error.response?.data?.message || 'Failed to add event');
            toast.error(error.response?.data?.message || 'Failed to add event');
        }
    };

    const handleEdit = (event) => {
        setEditFormData({
            _id: event._id,
            name: event.name,
            eventType: event.eventType?._id || '',
            date: new Date(event.date).toISOString().split('T')[0],
            location: event.location,
            description: event.description || '',
            status: event.status,
            image: event.image,
        });
        setShowModal(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const data = new FormData();
            data.append('name', editFormData.name);
            data.append('eventType', editFormData.eventType);
            data.append('date', editFormData.date);
            data.append('location', editFormData.location);
            data.append('description', editFormData.description);
            data.append('status', editFormData.status);
            if (editFormData.image && typeof editFormData.image !== 'string') {
                data.append('image', editFormData.image);
            }

            const response = await axios.put(
                `/api/events/${editFormData._id}`,
                data,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
            setEvents(events.map((event) => (event._id === editFormData._id ? response.data : event)));
            setShowModal(false);
            toast.success('Update su kien thanh cong!');
            fetchEvents(currentPage);
        } catch (error) {
            console.error('Error while cap nhat su kien:', error);
            setError(error.response?.data?.message || 'Update su kien that bai');
            toast.error(error.response?.data?.message || 'Update su kien that bai');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Ban co chac chan muon xoa su kien nay?')) {
            try {
                await axios.delete(`/api/events/${id}`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                });
                setEvents(events.filter((event) => event._id !== id));
                toast.success('Delete su kien thanh cong!');
                fetchEvents(currentPage);
            } catch (error) {
                console.error('Error while xoa su kien:', error);
                toast.error(error.response?.data?.message || 'Delete su kien that bai');
            }
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            const response = await axios.patch(
                `/api/events/${id}/status`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                }
            );
            setEvents(events.map((event) => (event._id === id ? response.data : event)));
            toast.success('Update trang thai thanh cong!');
            fetchEvents(currentPage);
        } catch (error) {
            console.error('Error while cap nhat trang thai:', error);
            toast.error(error.response?.data?.message || 'Update trang thai that bai');
        }
    };

    const handlePageChange = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
            window.scrollTo(0, 0);
        }
    };

    return (
        <Container fluid className="admin-container">
            <ToastContainer />
            <Row>
                <Col md={12}>
                    <h1 className="mb-4">Event Management</h1>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            {error && (
                                <div className="alert alert-danger" role="alert">
                                    {error}
                                </div>
                            )}
                            <Form onSubmit={handleSubmit}>
                                <Row>
                                    <Col md={2}>
                                        <Form.Group>
                                            <Form.Label>Ten su kien</Form.Label>
                                            <Form.Control
                                                type="text"
                                                placeholder="Ten su kien"
                                                value={formData.name}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, name: e.target.value })
                                                }
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={2}>
                                        <Form.Group>
                                            <Form.Label>The loai su kien</Form.Label>
                                            <Form.Control
                                                as="select"
                                                value={formData.eventType}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, eventType: e.target.value })
                                                }
                                                required
                                            >
                                                <option value="">Chon the loai</option>
                                                {eventTypes.map((type) => (
                                                    <option key={type._id} value={type._id}>
                                                        {type.name}
                                                    </option>
                                                ))}
                                            </Form.Control>
                                        </Form.Group>
                                    </Col>
                                    <Col md={2}>
                                        <Form.Group>
                                            <Form.Label>Event Date</Form.Label>
                                            <Form.Control
                                                type="date"
                                                value={formData.date}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, date: e.target.value })
                                                }
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={2}>
                                        <Form.Group>
                                            <Form.Label>Dia diem</Form.Label>
                                            <Form.Control
                                                type="text"
                                                placeholder="Dia diem"
                                                value={formData.location}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, location: e.target.value })
                                                }
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={2}>
                                        <Form.Group>
                                            <Form.Label>Mo ta</Form.Label>
                                            <Form.Control
                                                type="text"
                                                placeholder="Mo ta (tuy chon)"
                                                value={formData.description}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, description: e.target.value })
                                                }
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={2}>
                                        <Form.Group>
                                            <Form.Label>Status</Form.Label>
                                            <Form.Control
                                                as="select"
                                                value={formData.status}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, status: e.target.value })
                                                }
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="Approved">Approved</option>
                                                <option value="Cancel">Cancel</option>
                                            </Form.Control>
                                        </Form.Group>
                                    </Col>
                                    <Col md={2}>
                                        <Form.Group>
                                            <Form.Label>Event Images</Form.Label>
                                            <Form.Control
                                                type="file"
                                                accept="image/*"
                                                ref={fileInputRef}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, image: e.target.files[0] })
                                                }
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={2} className="d-flex align-items-end">
                                        <Button type="submit" variant="primary">
                                            Add Event
                                        </Button>
                                    </Col>
                                </Row>
                            </Form>
                        </Card.Body>
                    </Card>
                    <Card className="admin-card">
                        <Card.Body>
                            <Table striped bordered hover responsive>
                                <thead>
                                    <tr>
                                        <th>Ten su kien</th>
                                        <th>The loai</th>
                                        <th>Event Date</th>
                                        <th>Dia diem</th>
                                        <th>Mo ta</th>
                                        <th>Status</th>
                                        <th>Image</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {events.map((event) => (
                                        <tr key={event._id}>
                                            <td>{event.name}</td>
                                            <td>{event.eventType?.name || 'Unknown'}</td>
                                            <td>{new Date(event.date).toLocaleDateString('vi-VN')}</td>
                                            <td>{event.location}</td>
                                            <td>{event.description || '-'}</td>
                                            <td>
                                                <Dropdown>
                                                    <Dropdown.Toggle
                                                        variant={
                                                            event.status === 'Approved'
                                                                ? 'success'
                                                                : event.status === 'Cancel'
                                                                    ? 'danger'
                                                                    : 'warning'
                                                        }
                                                        size="sm"
                                                    >
                                                        {event.status}
                                                    </Dropdown.Toggle>
                                                    <Dropdown.Menu>
                                                        <Dropdown.Item
                                                            onClick={() =>
                                                                handleUpdateStatus(event._id, 'Pending')
                                                            }
                                                        >
                                                            Pending
                                                        </Dropdown.Item>
                                                        <Dropdown.Item
                                                            onClick={() =>
                                                                handleUpdateStatus(event._id, 'Approved')
                                                            }
                                                        >
                                                            Approved
                                                        </Dropdown.Item>
                                                        <Dropdown.Item
                                                            onClick={() =>
                                                                handleUpdateStatus(event._id, 'Cancel')
                                                            }
                                                        >
                                                            Cancel
                                                        </Dropdown.Item>
                                                    </Dropdown.Menu>
                                                </Dropdown>
                                            </td>
                                            <td>
                                                {event.image ? (
                                                    <img
                                                        src={event.image}
                                                        alt={event.name}
                                                        style={{ width: '100px', height: 'auto' }}
                                                        onError={(e) => {
                                                            console.error('Error loading image:', event.image);
                                                            e.target.src = 'https://via.placeholder.com/100x100?text=Error';
                                                        }}
                                                    />
                                                ) : (
                                                    '-'
                                                )}
                                            </td>
                                            <td>
                                                <OverlayTrigger
                                                    placement="top"
                                                    overlay={<Tooltip id="edit-tooltip">Edit</Tooltip>}
                                                >
                                                    <Button
                                                        variant="link"
                                                        className="action-btn edit-btn"
                                                        onClick={() => handleEdit(event)}
                                                    >
                                                        <FaEdit />
                                                    </Button>
                                                </OverlayTrigger>
                                                <OverlayTrigger
                                                    placement="top"
                                                    overlay={<Tooltip id="delete-tooltip">Delete</Tooltip>}
                                                >
                                                    <Button
                                                        variant="link"
                                                        className="action-btn delete-btn"
                                                        onClick={() => handleDelete(event._id)}
                                                    >
                                                        <FaTrash />
                                                    </Button>
                                                </OverlayTrigger>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>

                            {totalEvents > 0 && (
                                <Row className="mt-4">
                                    <Col className="d-flex justify-content-between align-items-center">
                                        <div>
                                            Total Events: {totalEvents}
                                        </div>
                                        <Pagination>
                                            <Pagination.First
                                                onClick={() => handlePageChange(1)}
                                                disabled={currentPage === 1}
                                            />
                                            <Pagination.Prev
                                                onClick={() => handlePageChange(currentPage - 1)}
                                                disabled={currentPage === 1}
                                            />
                                            {[...Array(totalPages).keys()].map((page) => (
                                                <Pagination.Item
                                                    key={page + 1}
                                                    active={page + 1 === currentPage}
                                                    onClick={() => handlePageChange(page + 1)}
                                                >
                                                    {page + 1}
                                                </Pagination.Item>
                                            ))}
                                            <Pagination.Next
                                                onClick={() => handlePageChange(currentPage + 1)}
                                                disabled={currentPage === totalPages}
                                            />
                                            <Pagination.Last
                                                onClick={() => handlePageChange(totalPages)}
                                                disabled={currentPage === totalPages}
                                            />
                                        </Pagination>
                                    </Col>
                                </Row>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Chinh sua su kien</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}
                    {editFormData && (
                        <Form onSubmit={handleUpdate}>
                            <Form.Group className="mb-3">
                                <Form.Label>Ten su kien</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={editFormData.name}
                                    onChange={(e) =>
                                        setEditFormData({ ...editFormData, name: e.target.value })
                                    }
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>The loai su kien</Form.Label>
                                <Form.Control
                                    as="select"
                                    value={editFormData.eventType}
                                    onChange={(e) =>
                                        setEditFormData({ ...editFormData, eventType: e.target.value })
                                    }
                                    required
                                >
                                    <option value="">Chon the loai</option>
                                    {eventTypes.map((type) => (
                                        <option key={type._id} value={type._id}>
                                            {type.name}
                                        </option>
                                    ))}
                                </Form.Control>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Event Date</Form.Label>
                                <Form.Control
                                    type="date"
                                    value={editFormData.date}
                                    onChange={(e) =>
                                        setEditFormData({ ...editFormData, date: e.target.value })
                                    }
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Dia diem</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={editFormData.location}
                                    onChange={(e) =>
                                        setEditFormData({ ...editFormData, location: e.target.value })
                                    }
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Mo ta</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={editFormData.description || ''}
                                    onChange={(e) =>
                                        setEditFormData({ ...editFormData, description: e.target.value })
                                    }
                                />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Status</Form.Label>
                                <Form.Control
                                    as="select"
                                    value={editFormData.status}
                                    onChange={(e) =>
                                        setEditFormData({ ...editFormData, status: e.target.value })
                                    }
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Cancel">Cancel</option>
                                </Form.Control>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Current Image</Form.Label>
                                <div>
                                    {editFormData.image ? (
                                        <img
                                            src={editFormData.image}
                                            alt={editFormData.name}
                                            style={{ width: '100px', height: 'auto' }}
                                            onError={(e) => {
                                                console.error('Error loading image:', editFormData.image);
                                                e.target.src = 'https://via.placeholder.com/100x100?text=Error';
                                            }}
                                        />
                                    ) : (
                                        <p>No image yet</p>
                                    )}
                                </div>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Thay doi hinh anh</Form.Label>
                                <Form.Control
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                        setEditFormData({ ...editFormData, image: e.target.files[0] })
                                    }
                                />
                            </Form.Group>
                            <Button variant="primary" type="submit">
                                Save Changes
                            </Button>
                        </Form>
                    )}
                </Modal.Body>
            </Modal>
        </Container>
    );
}

export default AdminEvents;
