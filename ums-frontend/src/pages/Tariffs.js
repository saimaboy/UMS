import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form } from 'react-bootstrap';

const Tariffs = () => {
  const [tariffs, setTariffs] = useState([]);
  const [utilities, setUtilities] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    utility_type_id: '',
    name: '',
    rate_per_unit: 0,
    effective_from: '',
    effective_to: ''
  });
  const [editingId, setEditingId] = useState(null);

  const fetchTariffs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tariffs');
      setTariffs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUtilities = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/customers'); // Fetch utility types from backend
      // Or create a separate API for utility types
      setUtilities([
        { utility_type_id: 1, name: 'Electricity' },
        { utility_type_id: 2, name: 'Water' },
        { utility_type_id: 3, name: 'Gas' },
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTariffs();
    fetchUtilities();
  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/tariffs/${editingId}`, formData);
      } else {
        await axios.post('http://localhost:5000/api/tariffs', formData);
      }
      fetchTariffs();
      setShowModal(false);
      setFormData({ utility_type_id: '', name: '', rate_per_unit: 0, effective_from: '', effective_to: '' });
      setEditingId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = tariff => {
    setEditingId(tariff.tariff_id);
    setFormData({
      utility_type_id: tariff.utility_type_id,
      name: tariff.tariff_name,
      rate_per_unit: tariff.rate_per_unit,
      effective_from: tariff.effective_from,
      effective_to: tariff.effective_to
    });
    setShowModal(true);
  };

  const handleDelete = async id => {
    if (window.confirm('Are you sure to delete this tariff?')) {
      await axios.delete(`http://localhost:5000/api/tariffs/${id}`);
      fetchTariffs();
    }
  };

  return (
    <div className="container mt-4">
      <h2>Tariffs</h2>
      <Button className="mb-3" onClick={() => setShowModal(true)}>Add Tariff</Button>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Utility Type</th>
            <th>Tariff Name</th>
            <th>Rate per Unit</th>
            <th>Effective From</th>
            <th>Effective To</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tariffs.map(t => (
            <tr key={t.tariff_id}>
              <td>{t.tariff_id}</td>
              <td>{t.utility_type}</td>
              <td>{t.tariff_name}</td>
              <td>{t.rate_per_unit}</td>
              <td>{t.effective_from}</td>
              <td>{t.effective_to}</td>
              <td>
                <Button variant="warning" size="sm" onClick={() => handleEdit(t)}>Edit</Button>{' '}
                <Button variant="danger" size="sm" onClick={() => handleDelete(t.tariff_id)}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => { setShowModal(false); setEditingId(null); }}>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? 'Edit Tariff' : 'Add Tariff'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-2">
              <Form.Label>Utility Type</Form.Label>
              <Form.Select name="utility_type_id" value={formData.utility_type_id} onChange={handleChange} required>
                <option value="">Select Utility</option>
                {utilities.map(u => (
                  <option key={u.utility_type_id} value={u.utility_type_id}>{u.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Tariff Name</Form.Label>
              <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Rate per Unit</Form.Label>
              <Form.Control type="number" step="0.01" name="rate_per_unit" value={formData.rate_per_unit} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Effective From</Form.Label>
              <Form.Control type="date" name="effective_from" value={formData.effective_from} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Effective To</Form.Label>
              <Form.Control type="date" name="effective_to" value={formData.effective_to} onChange={handleChange} />
            </Form.Group>
            <Button type="submit">{editingId ? 'Update Tariff' : 'Add Tariff'}</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Tariffs;
