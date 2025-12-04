import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form } from 'react-bootstrap';

const MeterReadings = () => {
  const [readings, setReadings] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    meter_id: '',
    reading_date: '',
    reading_value: '',
    recorded_by: ''
  });

  // Fetch all meter readings
  const fetchReadings = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/meter-readings');
      setReadings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReadings();
  }, []);

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/meter-readings', formData);
      fetchReadings();
      setShowModal(false);
      setFormData({ meter_id: '', reading_date: '', reading_value: '', recorded_by: '' });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Meter Readings</h2>
      <Button className="mb-3" onClick={() => setShowModal(true)}>Add Reading</Button>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Meter Number</th>
            <th>Customer</th>
            <th>Utility Type</th>
            <th>Date</th>
            <th>Reading</th>
            <th>Recorded By</th>
          </tr>
        </thead>
        <tbody>
          {readings.map(r => (
            <tr key={r.reading_id}>
              <td>{r.reading_id}</td>
              <td>{r.meter_number}</td>
              <td>{r.customer_name}</td>
              <td>{r.utility_type}</td>
              <td>{r.reading_date}</td>
              <td>{r.reading_value}</td>
              <td>{r.recorded_by}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Meter Reading</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-2">
              <Form.Label>Meter ID</Form.Label>
              <Form.Control type="number" name="meter_id" value={formData.meter_id} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Reading Date</Form.Label>
              <Form.Control type="date" name="reading_date" value={formData.reading_date} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Reading Value</Form.Label>
              <Form.Control type="number" step="0.01" name="reading_value" value={formData.reading_value} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Recorded By</Form.Label>
              <Form.Control type="text" name="recorded_by" value={formData.recorded_by} onChange={handleChange} required />
            </Form.Group>
            <Button type="submit">Add Reading</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MeterReadings;
