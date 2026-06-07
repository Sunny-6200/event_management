import React, { useState } from 'react';
import { Container, Table, Button, Modal, Form } from 'react-bootstrap';

function AdminUsers() {
    const [users, setUsers] = useState([
        { id: 1, name: 'John Doe', email: 'a@example.com', role: 'Customer', status: 'Active' },
        { id: 2, name: 'Tran Thi B', email: 'b@example.com', role: 'Nhan vien', status: 'Khoa' },
    ]);

    const [showModal, setShowModal] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', email: '', role: '', status: '' });

    const handleAddUser = () => {
        setUsers([...users, { id: users.length + 1, ...newUser }]);
        setShowModal(false);
        setNewUser({ name: '', email: '', role: '', status: '' });
    };

    return (
        <Container>
            <h2 className="mb-4">User Management</h2>
            <Button variant="primary" className="mb-4" onClick={() => setShowModal(true)}>
                Add User
            </Button>
            <Table striped bordered hover className="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Ten</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.role}</td>
                            <td>{user.status}</td>
                            <td>
                                <Button variant="warning" size="sm">
                                    Edit
                                </Button>{' '}
                                <Button variant="danger" size="sm">
                                    Delete
                                </Button>{' '}
                                <Button variant="secondary" size="sm">
                                    {user.status === 'Active' ? 'Khoa' : 'Mo khoa'}
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            {/* Modal Add User */}
            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Add User</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form className="admin-form">
                        <Form.Group className="mb-3">
                            <Form.Label>Ten</Form.Label>
                            <Form.Control
                                type="text"
                                value={newUser.name}
                                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                                type="email"
                                value={newUser.email}
                                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Role</Form.Label>
                            <Form.Select
                                value={newUser.role}
                                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                                required
                            >
                                <option value="">Chon vai tro</option>
                                <option value="Admin">Admin</option>
                                <option value="Nhan vien">Nhan vien</option>
                                <option value="Customer">Customer</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Status</Form.Label>
                            <Form.Select
                                value={newUser.status}
                                onChange={(e) => setNewUser({ ...newUser, status: e.target.value })}
                                required
                            >
                                <option value="">Chon trang thai</option>
                                <option value="Active">Active</option>
                                <option value="Khoa">Khoa</option>
                            </Form.Select>
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Dong
                    </Button>
                    <Button variant="primary" onClick={handleAddUser}>
                        Add
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
}

export default AdminUsers;