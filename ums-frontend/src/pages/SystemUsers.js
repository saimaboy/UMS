import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form } from 'react-bootstrap';

const SystemUsers = () => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    full_name: '',
    role: 'FieldOfficer',
    email: '',
    active: true
  });
  const [editingId, setEditingId] = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/system-users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/system-users/${editingId}`, formData);
      } else {
        await axios.post('http://localhost:5000/api/system-users', formData);
      }
      fetchUsers();
      setShowModal(false);
      setFormData({ username: '', full_name: '', role: 'FieldOfficer', email: '', active: true });
      setEditingId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = user => {
    setEditingId(user.user_id);
    setFormData({
      username: user.username,
      full_name: user.full_name,
      role: user.role,
      email: user.email,
      active: user.active
    });
    setShowModal(true);
  };

  const handleDelete = async id => {
    if (window.confirm('Are you sure to delete this user?')) {
      await axios.delete(`http://localhost:5000/api/system-users/${id}`);
      fetchUsers();
    }
  };

  return (
    <div className="container mt-4">
      <h2>System Users</h2>
      <Button className="mb-3" onClick={() => setShowModal(true)}>Add User</Button>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Username</th>
            <th>Full Name</th>
            <th>Role</th>
            <th>Email</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.user_id}>
              <td>{u.user_id}</td>
              <td>{u.username}</td>
              <td>{u.full_name}</td>
              <td>{u.role}</td>
              <td>{u.email}</td>
              <td>{u.active ? 'Yes' : 'No'}</td>
              <td>
                <Button variant="warning" size="sm" onClick={() => handleEdit(u)}>Edit</Button>{' '}
                <Button variant="danger" size="sm" onClick={() => handleDelete(u.user_id)}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => { setShowModal(false); setEditingId(null); }}>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? 'Edit User' : 'Add User'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            {!editingId && (
              <Form.Group className="mb-2">
                <Form.Label>Username</Form.Label>
                <Form.Control type="text" name="username" value={formData.username} onChange={handleChange} required />
              </Form.Group>
            )}
            <Form.Group className="mb-2">
              <Form.Label>Full Name</Form.Label>
              <Form.Control type="text" name="full_name" value={formData.full_name} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Role</Form.Label>
              <Form.Select name="role" value={formData.role} onChange={handleChange}>
                <option>Admin</option>
                <option>FieldOfficer</option>
                <option>Cashier</option>
                <option>Manager</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Check type="checkbox" name="active" label="Active" checked={formData.active} onChange={handleChange} />
            </Form.Group>
            <Button type="submit">{editingId ? 'Update User' : 'Add User'}</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default SystemUsers;
