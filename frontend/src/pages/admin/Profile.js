import React, { useState, useEffect } from 'react';
import { Container, Form, Button } from 'react-bootstrap';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';

function AdminProfile() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState({
        username: '',
        fullName: '',
        email: '',
        phone: '',
        address: '',
    });

    const [password, setPassword] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [error, setError] = useState('');

    // Load current admin information
    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please log in to view your profile');
                toast.error('Please log in to view your profile');
                navigate('/login');
                return;
            }

            const response = await axios.get('http://localhost:5000/api/users/me', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setProfile(response.data);
        } catch (error) {
            console.error('Error while loading profile information:', error);
            setError(error.response?.data?.message || 'Failed to load profile information');
            toast.error(error.response?.data?.message || 'Failed to load profile information');
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
            }
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        fetchProfile();
    }, []);

    // Frontend validation
    const validateProfile = () => {
        if (!profile.username || profile.username.length < 3) {
            setError('Username phai co it nhat 3 ky tu');
            return false;
        }
        if (!profile.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
            setError('Invalid email');
            return false;
        }
        if (profile.phone && !/^(0[1-9][0-9]{8,9})$/.test(profile.phone)) {
            setError('Phone Number khong hop le');
            return false;
        }
        return true;
    };

    const validatePassword = () => {
        if (!password.oldPassword || !password.newPassword || !password.confirmPassword) {
            setError('Please fill in all required fields');
            return false;
        }
        if (password.newPassword !== password.confirmPassword) {
            setError('Password confirmation does not match!');
            return false;
        }
        if (password.newPassword.length < 6) {
            setError('New Password phai co it nhat 6 ky tu');
            return false;
        }
        return true;
    };

    // Update thong tin ca nhan
    const handleSaveProfile = async () => {
        if (!validateProfile()) {
            toast.error(error);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please log in to update your profile');
                toast.error('Please log in to update your profile');
                navigate('/login');
                return;
            }

            const response = await axios.put('http://localhost:5000/api/users/me', profile, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setProfile(response.data);
            toast.success('Profile da duoc cap nhat!');
            setError('');

            // Update thong tin user trong localStorage
            localStorage.setItem('user', JSON.stringify({
                id: response.data._id,
                email: response.data.email,
                role: response.data.role,
            }));
        } catch (error) {
            console.error('Error while updating profile:', error);
            setError(error.response?.data?.message || 'Update ho so that bai');
            toast.error(error.response?.data?.message || 'Update ho so that bai');
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
            }
        }
    };

    // Change Password
    const handleChangePassword = async () => {
        if (!validatePassword()) {
            toast.error(error);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please log in to change your password');
                toast.error('Please log in to change your password');
                navigate('/login');
                return;
            }

            await axios.put('http://localhost:5000/api/users/change-password', password, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setPassword({ oldPassword: '', newPassword: '', confirmPassword: '' });
            toast.success('Password has been changed!');
            setError('');
        } catch (error) {
            console.error('Error while changing password:', error);
            setError(error.response?.data?.message || 'Change Password that bai');
            toast.error(error.response?.data?.message || 'Change Password that bai');
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
            }
        }
    };

    return (
        <Container>
            <ToastContainer />
            <h2 className="mb-4">Admin Profile</h2>
            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}
            <h4>Personal Information</h4>
            <Form className="admin-form mb-5">
                <Form.Group className="mb-3">
                    <Form.Label>Username</Form.Label>
                    <Form.Control
                        type="text"
                        value={profile.username}
                        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control
                        type="text"
                        value={profile.fullName || ''}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Phone Number</Form.Label>
                    <Form.Control
                        type="text"
                        value={profile.phone || ''}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Address</Form.Label>
                    <Form.Control
                        type="text"
                        value={profile.address || ''}
                        onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    />
                </Form.Group>
                <Button variant="primary" onClick={handleSaveProfile}>
                    Save Information
                </Button>
            </Form>

            <h4>Change Password</h4>
            <Form className="admin-form">
                <Form.Group className="mb-3">
                    <Form.Label>Old Password</Form.Label>
                    <Form.Control
                        type="password"
                        value={password.oldPassword}
                        onChange={(e) => setPassword({ ...password, oldPassword: e.target.value })}
                        required
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>New Password</Form.Label>
                    <Form.Control
                        type="password"
                        value={password.newPassword}
                        onChange={(e) => setPassword({ ...password, newPassword: e.target.value })}
                        required
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Confirm New Password</Form.Label>
                    <Form.Control
                        type="password"
                        value={password.confirmPassword}
                        onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })}
                        required
                    />
                </Form.Group>
                <Button variant="primary" onClick={handleChangePassword}>
                    Change Password
                </Button>
            </Form>
        </Container>
    );
}

export default AdminProfile;