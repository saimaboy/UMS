import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form } from 'react-bootstrap';

const TariffSlabs = () => {
  const [slabs, setSlabs] = useState([]);
  const [tariffs, setTariffs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    tariff_id: '',
    slab_min: 0,
    slab_max: 0,
    rate: 0,
    slab_order: 1
  });
  const [editingId, setEditingId] = useState(null);

  const fetchSlabs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tariffSlabs');
      setSlabs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTariffs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tariffs');
      setTariffs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSlabs();
    fetchTariffs();
  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/tariffSlabs/${editingId}`, formData);
      } else {
        await axios.post('http://localhost:5000/api/tariffSlabs', formData);
      }
      fetchSlabs();
      setShowModal(false);
      setFormData({ tariff_id: '', slab_min: 0, slab_max: 0, rate: 0, slab_order: 1 });
      setEditingId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = slab => {
    setEditingId(slab.slab_id);
    setFormData({
      tariff_id: slab.tariff_id,
      slab_min: slab.slab_min,
      slab_max: slab.slab_max || 0,
      rate: slab.rate,
      slab_order: slab.slab_order
    });
    setShowModal(true);
  };

  const handleDelete = async id => {
    if (window.confirm('Are you sure to delete this slab?')) {
      await axios.delete(`http://localhost:5000/api/tariffSlabs/${id}`);
      fetchSlabs();
    }
  };

  return (
    <div className="container mt-4">
      <h2>Tariff Slabs</h2>
      <Button className="mb-3" onClick={() => setShowModal(true)}>Add Slab</Button>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Tariff</th>
            <th>Min</th>
            <th>Max</th>
            <th>Rate</th>
            <th>Order</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {slabs.map(s => (
            <tr key={s.slab_id}>
              <td>{s.slab_id}</td>
              <td>{s.tariff_name}</td>
              <td>{s.slab_min}</td>
              <td>{s.slab_max}</td>
              <td>{s.rate}</td>
              <td>{s.slab_order}</td>
              <td>
                <Button variant="warning" size="sm" onClick={() => handleEdit(s)}>Edit</Button>{' '}
                <Button variant="danger" size="sm" onClick={() => handleDelete(s.slab_id)}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => { setShowModal(false); setEditingId(null); }}>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? 'Edit Slab' : 'Add Slab'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-2">
              <Form.Label>Tariff</Form.Label>
              <Form.Select name="tariff_id" value={formData.tariff_id} onChange={handleChange} required>
                <option value="">Select Tariff</option>
                {tariffs.map(t => (
                  <option key={t.tariff_id} value={t.tariff_id}>{t.tariff_name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Slab Min</Form.Label>
              <Form.Control type="number" step="0.01" name="slab_min" value={formData.slab_min} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Slab Max</Form.Label>
              <Form.Control type="number" step="0.01" name="slab_max" value={formData.slab_max} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Rate</Form.Label>
              <Form.Control type="number" step="0.01" name="rate" value={formData.rate} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Slab Order</Form.Label>
              <Form.Control type="number" name="slab_order" value={formData.slab_order} onChange={handleChange} required />
            </Form.Group>
            <Button type="submit">{editingId ? 'Update Slab' : 'Add Slab'}</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default TariffSlabs;
