// frontend/src/pages/client/CustomerAccount.js
import React, { useState } from 'react';
import { Container, Row, Col, Card, Tabs, Tab, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function CustomerAccount() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleEditToggle = () => {
    setEditMode(!editMode);
    setError('');
    setSuccess('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const response = await axios.put(
        `http://localhost:5000/api/users/${user.id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      localStorage.setItem('user', JSON.stringify({ ...user, ...response.data }));
      setSuccess('Update thong tin thanh cong!');
      toast.success('Update thong tin thanh cong!');
      setEditMode(false);
    } catch (error) {
      setError(error.response?.data?.message || 'Update that bai');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setError('New Password va xac nhan mat khau khong khop!');
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/api/users/${user.id}/password`,
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      setSuccess('Change Password thanh cong!');
      toast.success('Change Password thanh cong!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
    } catch (error) {
      setError(error.response?.data?.message || 'Change Password that bai');
    }
  };

  return (
    <div className="account-page" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <ToastContainer />
      <Container className="py-5">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <h2 className="text-primary">Your Account</h2>
              <Button variant="danger" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </Col>
        </Row>

        {/* Tabs */}
        <Row className="justify-content-center">
          <Col md={10} lg={8}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <div className="text-center mb-4">
                  <img
                    src="https://via.placeholder.com/120"
                    alt="Avatar"
                    className="rounded-circle mb-3 avatar-img"
                    style={{ width: '120px', height: '120px' }}
                  />
                  <h4>{user?.fullName || 'Not updated'}</h4>
                  <p className="text-muted">{user?.role}</p>
                </div>

                {error && <Alert variant="danger">{error}</Alert>}
                {success && <Alert variant="success">{success}</Alert>}

                <Tabs defaultActiveKey="profile" id="account-tabs" className="mb-4">
                  {/* Tab Account Information */}
                  <Tab eventKey="profile" title="Account Information">
                    {editMode ? (
                      <Form onSubmit={handleUpdateProfile}>
                        <Form.Group className="mb-3" controlId="formFullName">
                          <Form.Label>Full Name</Form.Label>
                          <Form.Control
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="formEmail">
                          <Form.Label>Email</Form.Label>
                          <Form.Control
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>

                        <div className="d-flex justify-content-between">
                          <Button variant="secondary" onClick={handleEditToggle}>
                            Cancel
                          </Button>
                          <Button variant="primary" type="submit">
                            Save Changes
                          </Button>
                        </div>
                      </Form>
                    ) : (
                      <div>
                        <p>
                          <strong>Email:</strong> {user?.email}
                        </p>
                        <p>
                          <strong>Full Name:</strong>{' '}
                          {user?.fullName || 'Not updated'}
                        </p>
                        <p>
                          <strong>Role:</strong> {user?.role}
                        </p>
                        <Button variant="outline-primary" onClick={handleEditToggle}>
                          Edit Information
                        </Button>
                      </div>
                    )}
                  </Tab>

                  {/* Tab Change Password */}
                  <Tab eventKey="password" title="Change Password">
                    <Form onSubmit={handleChangePassword}>
                      <Form.Group className="mb-3" controlId="formCurrentPassword">
                        <Form.Label>Current Password</Form.Label>
                        <Form.Control
                          type="password"
                          name="currentPassword"
                          value={passwordData.currentPassword}
                          onChange={handlePasswordChange}
                          required
                        />
                      </Form.Group>

                      <Form.Group className="mb-3" controlId="formNewPassword">
                        <Form.Label>New Password</Form.Label>
                        <Form.Control
                          type="password"
                          name="newPassword"
                          value={passwordData.newPassword}
                          onChange={handlePasswordChange}
                          required
                        />
                      </Form.Group>

                      <Form.Group className="mb-3" controlId="formConfirmNewPassword">
                        <Form.Label>Confirm New Password</Form.Label>
                        <Form.Control
                          type="password"
                          name="confirmNewPassword"
                          value={passwordData.confirmNewPassword}
                          onChange={handlePasswordChange}
                          required
                        />
                      </Form.Group>

                      <Button variant="primary" type="submit">
                        Change Password
                      </Button>
                    </Form>
                  </Tab>
                </Tabs>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Footer */}
      <footer className="login-footer bg-dark text-white py-3 mt-auto">
        <Container className="text-center">
          <p>© 2025 DeletenDev. All Rights Reserved.</p>
          <p>Contact: xoandev@gmail.com | 08xxxx</p>
        </Container>
      </footer>
    </div>
  );
}

export default CustomerAccount;