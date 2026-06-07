import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

function AdminAnalytics() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalEvents: 0,
        totalBlogs: 0,
        totalBookings: 0,
        usersByRole: [],
        eventStats: [],
        bookingStats: { labels: [], data: [] },
    });

    // Load analytics data from the API
    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please log in to view analytics');
                return;
            }

            const response = await axios.get('http://localhost:5000/api/dashboard/stats', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setStats(response.data);
        } catch (error) {
            console.error('Error while lay du lieu thong ke:', error);
            toast.error(error.response?.data?.message || 'Failed to load analytics data');
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    // Bieu do so luong yeu cau dat lich theo thang
    const bookingChartData = {
        labels: stats.bookingStats.labels,
        datasets: [
            {
                label: 'So luong yeu cau dat lich',
                data: stats.bookingStats.data,
                backgroundColor: 'rgba(107, 72, 255, 0.6)',
                borderColor: 'rgba(107, 72, 255, 1)',
                borderWidth: 1,
            },
        ],
    };

    // Bieu do so luong nguoi dung theo vai tro
    const userRoleChartData = {
        labels: stats.usersByRole.map((role) => role.role),
        datasets: [
            {
                label: 'So luong nguoi dung',
                data: stats.usersByRole.map((role) => role.count),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 206, 86, 0.6)',
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    // Bieu do so luong su kien theo loai su kien
    const eventChartData = {
        labels: stats.eventStats.map((event) => event.name),
        datasets: [
            {
                label: 'Number of Events',
                data: stats.eventStats.map((event) => event.count),
                backgroundColor: 'rgba(75, 192, 192, 0.6)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
            },
        ],
    };

    return (
        <Container>
            <ToastContainer />
            <h2 className="mb-4">Analytics</h2>
            <Row>
                {/* Tong quan so lieu */}
                <Col md={3}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Total Users</Card.Title>
                            <Card.Text className="text-center" style={{ fontSize: '2rem' }}>
                                {stats.totalUsers}
                            </Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Total Events</Card.Title>
                            <Card.Text className="text-center" style={{ fontSize: '2rem' }}>
                                {stats.totalEvents}
                            </Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Total Blogs</Card.Title>
                            <Card.Text className="text-center" style={{ fontSize: '2rem' }}>
                                {stats.totalBlogs}
                            </Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Total Bookings</Card.Title>
                            <Card.Text className="text-center" style={{ fontSize: '2rem' }}>
                                {stats.totalBookings}
                            </Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            <Row>
                {/* Bieu do so luong yeu cau dat lich theo thang */}
                <Col md={6}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>So luong yeu cau dat lich theo thang</Card.Title>
                            <Bar data={bookingChartData} />
                        </Card.Body>
                    </Card>
                </Col>
                {/* Bieu do so luong nguoi dung theo vai tro */}
                <Col md={6}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Number of users by role</Card.Title>
                            <Pie data={userRoleChartData} />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            <Row>
                {/* Bieu do so luong su kien theo loai su kien */}
                <Col md={6}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Events by Type su kien</Card.Title>
                            <Bar data={eventChartData} />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default AdminAnalytics;