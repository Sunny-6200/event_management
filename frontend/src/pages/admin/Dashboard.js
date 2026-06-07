import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function AdminDashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalEvents: 0,
        totalBlogs: 0,
        totalBookings: 0,
    });
    const [chartData, setChartData] = useState({
        labels: [],
        datasets: [
            {
                label: 'Number of Events',
                data: [],
                backgroundColor: 'rgba(107, 72, 255, 0.6)',
                borderColor: 'rgba(107, 72, 255, 1)',
                borderWidth: 1,
            },
        ],
    });

    // Load aggregated data from the API
    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                };

                // Goi API tong hop
                const response = await axios.get('http://localhost:5000/api/dashboard/stats', config);
                const { totalUsers, totalEvents, totalBlogs, totalBookings, eventStats } = response.data;

                // Update so lieu
                setStats({
                    totalUsers,
                    totalEvents,
                    totalBlogs,
                    totalBookings,
                });

                // Update du lieu bieu do
                setChartData({
                    labels: eventStats.map((stat) => stat.name),
                    datasets: [
                        {
                            label: 'Number of Events',
                            data: eventStats.map((stat) => stat.count),
                            backgroundColor: 'rgba(107, 72, 255, 0.6)',
                            borderColor: 'rgba(107, 72, 255, 1)',
                            borderWidth: 1,
                        },
                    ],
                });
            } catch (error) {
                console.error('Error while lay du lieu:', error);
                if (error.response && error.response.status === 429) {
                    toast.error('Too many requests, please try again later!');
                } else if (error.response && error.response.status === 401) {
                    toast.error('Your session has expired. Please log in again!');
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    navigate('/login');
                } else {
                    toast.error('Error while loading dashboard data: ' + error.message);
                }
            }
        };
        fetchData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
        toast.success('Logout thanh cong!');
    };

    const refreshData = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            };

            const response = await axios.get('http://localhost:5000/api/dashboard/stats', config);
            const { totalUsers, totalEvents, totalBlogs, totalBookings, eventStats } = response.data;

            setStats({
                totalUsers,
                totalEvents,
                totalBlogs,
                totalBookings,
            });

            setChartData({
                labels: eventStats.map((stat) => stat.name),
                datasets: [
                    {
                        label: 'Number of Events',
                        data: eventStats.map((stat) => stat.count),
                        backgroundColor: 'rgba(107, 72, 255, 0.6)',
                        borderColor: 'rgba(107, 72, 255, 1)',
                        borderWidth: 1,
                    },
                ],
            });

            toast.info('Data has been refreshed!');
        } catch (error) {
            console.error('Error while refreshing data:', error);
            if (error.response && error.response.status === 429) {
                toast.error('Too many requests, please try again later!');
            } else if (error.response && error.response.status === 401) {
                toast.error('Your session has expired. Please log in again!');
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
            } else {
                toast.error('Error while refreshing data: ' + error.message);
            }
        }
    };

    return (
        <Container>
            <h2 className="mb-4">Dashboard</h2>
            {user && (
                <div className="mb-4 d-flex justify-content-between align-items-center">
                    <p>Hello, {user.email} ({user.role})</p>
                    <div>
                        <Button variant="info" className="me-2" onClick={refreshData}>
                            Refresh
                        </Button>
                        <Button variant="danger" onClick={handleLogout}>
                            Logout
                        </Button>
                    </div>
                </div>
            )}
            <Row>
                <Col md={3}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Total Users</Card.Title>
                            <Card.Text>{stats.totalUsers}</Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Total Events</Card.Title>
                            <Card.Text>{stats.totalEvents}</Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Total Blog Posts</Card.Title>
                            <Card.Text>{stats.totalBlogs}</Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="admin-card mb-4">
                        <Card.Body>
                            <Card.Title>Total Requests</Card.Title>
                            <Card.Text>{stats.totalBookings}</Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            <Row>
                <Col md={6}>
                    <Card className="admin-card">
                        <Card.Body>
                            <Card.Title>Events by Type</Card.Title>
                            <Bar data={chartData} />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        </Container>
    );
}

export default AdminDashboard;