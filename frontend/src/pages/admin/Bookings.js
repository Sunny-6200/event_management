// frontend/src/pages/admin/Bookings.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Table, Button, Container, Badge, Form, Row, Col, Pagination } from 'react-bootstrap';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Bookings = () => {
    const [bookings, setBookings] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalBookings, setTotalBookings] = useState(0);
    const limit = 5; // So dat lich tren moi trang
    const [rejectReason, setRejectReason] = useState(''); // State de luu ly do tu choi
    const [showRejectInput, setShowRejectInput] = useState(null); // State de hien thi input ly do tu choi

    // Get bookings with pagination
    const fetchBookings = async (page = 1) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`/api/bookings?page=${page}&limit=${limit}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setBookings(response.data.bookings || []);
            setCurrentPage(response.data.currentPage || 1);
            setTotalPages(response.data.totalPages || 1);
            setTotalBookings(response.data.totalBookings || 0);
        } catch (error) {
            console.error('Error while lay danh sach dat lich:', error);
            toast.error('Error while lay danh sach dat lich!');
            setBookings([]);
            setTotalPages(1);
            setTotalBookings(0);
        }
    };

    useEffect(() => {
        fetchBookings(currentPage);
    }, [currentPage]);

    // Handle booking approval
    const handleApprove = async (id) => {
        const confirmApprove = window.confirm('Ban co chac chan muon phe duyet dat lich nay?');
        if (!confirmApprove) return;

        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(
                `/api/bookings/${id}/approve`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            setBookings(bookings.map((booking) =>
                booking._id === id ? response.data : booking
            ));
            toast.success('Approved dat lich!');
            fetchBookings(currentPage); // Refresh danh sach sau khi phe duyet
        } catch (error) {
            console.error('Error while phe duyet:', error);
            toast.error('Error while phe duyet: ' + error.response.data.message);
        }
    };

    // Handle booking rejection
    const handleReject = async (id) => {
        if (!rejectReason) {
            toast.warn('Please enter a rejection reason!');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(
                `/api/bookings/${id}/reject`,
                { reason: rejectReason },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            setBookings(bookings.map((booking) =>
                booking._id === id ? response.data : booking
            ));
            setRejectReason(''); // Reset ly do tu choi
            setShowRejectInput(null); // An input ly do tu choi
            toast.success('Da tu choi dat lich!');
            fetchBookings(currentPage); // Refresh danh sach sau khi tu choi
        } catch (error) {
            console.error('Error while tu choi:', error);
            toast.error('Error while tu choi: ' + error.response.data.message);
        }
    };

    // Handle pagination
    const handlePageChange = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
            window.scrollTo(0, 0); // Cuon len dau trang khi chuyen trang
        }
    };

    return (
        <Container className="my-4">
            <h2 className="mb-4 text-center">Booking Management</h2>
            <Table striped bordered hover responsive className="shadow-sm">
                <thead className="table-primary">
                    <tr>
                        <th>ID</th>
                        <th>Customer</th>
                        <th>Loai su kien</th>
                        <th>Event Date</th>
                        <th>Status</th>
                        <th>Ly do tu choi</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {bookings.length > 0 ? (
                        bookings.map((booking, index) => (
                            <tr key={booking._id}>
                                <td>{(currentPage - 1) * limit + index + 1}</td>
                                <td>{booking.customerName}</td>
                                <td>{booking.eventType}</td>
                                <td>{new Date(booking.eventDate).toLocaleDateString('vi-VN')}</td>
                                <td>
                                    {booking.status === 'Pending' && (
                                        <Badge bg="warning" text="dark">
                                            Pending
                                        </Badge>
                                    )}
                                    {booking.status === 'Approved' && (
                                        <Badge bg="success">Approved</Badge>
                                    )}
                                    {booking.status === 'Rejected' && (
                                        <Badge bg="danger">Da tu choi</Badge>
                                    )}
                                </td>
                                <td>
                                    {booking.status === 'Rejected' && booking.rejectReason
                                        ? booking.rejectReason
                                        : '-'}
                                </td>
                                <td>
                                    {booking.status === 'Pending' && (
                                        <div className="d-flex align-items-center">
                                            <Button
                                                variant="success"
                                                size="sm"
                                                className="me-2"
                                                onClick={() => handleApprove(booking._id)}
                                            >
                                                Approve
                                            </Button>
                                            {showRejectInput === booking._id ? (
                                                <div className="d-flex align-items-center">
                                                    <Form.Control
                                                        type="text"
                                                        placeholder="Nhap ly do tu choi"
                                                        value={rejectReason}
                                                        onChange={(e) =>
                                                            setRejectReason(e.target.value)
                                                        }
                                                        className="me-2"
                                                        size="sm"
                                                    />
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => handleReject(booking._id)}
                                                    >
                                                        Xac nhan tu choi
                                                    </Button>
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        className="ms-2"
                                                        onClick={() => {
                                                            setShowRejectInput(null);
                                                            setRejectReason('');
                                                        }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            ) : (
                                                <Button
                                                    variant="danger"
                                                    size="sm"
                                                    onClick={() =>
                                                        setShowRejectInput(booking._id)
                                                    }
                                                >
                                                    Reject
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="7" className="text-center">
                                No bookings found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </Table>

            {totalBookings > 0 && (
                <Row className="mt-4">
                    <Col className="d-flex justify-content-between align-items-center">
                        <div>
                            Total Bookings: {totalBookings}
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

            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        </Container>
    );
};

export default Bookings;