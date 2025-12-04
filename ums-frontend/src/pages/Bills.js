import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form } from 'react-bootstrap';

const Bills = () => {
  const [bills, setBills] = useState([]);
  const [meters, setMeters] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ meter_id: '', reading_date: '' });

  const fetchBills = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/bills');
      setBills(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMeters = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/meters');
      setMeters(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBills();
    fetchMeters();
  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleGenerate = async e => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/bills/generate', formData);
      fetchBills();
      setShowModal(false);
      setFormData({ meter_id: '', reading_date: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/bills/${id}`, { status });
      fetchBills();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async id => {
    if (window.confirm('Are you sure to delete this bill?')) {
      await axios.delete(`http://localhost:5000/api/bills/${id}`);
      fetchBills();
    }
  };

  return (
    <div className="container mt-4">
      <h2>Bills</h2>
      <Button className="mb-3" onClick={() => setShowModal(true)}>Generate Bill</Button>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Bill Number</th>
            <th>Customer</th>
            <th>Meter</th>
            <th>Bill From</th>
            <th>Bill To</th>
            <th>Consumption</th>
            <th>Amount</th>
            <th>Outstanding</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bills.map(b => (
            <tr key={b.bill_id}>
              <td>{b.bill_id}</td>
              <td>{b.bill_number}</td>
              <td>{b.customer_name}</td>
              <td>{b.meter_number}</td>
              <td>{b.bill_from}</td>
              <td>{b.bill_to}</td>
              <td>{b.consumption}</td>
              <td>{b.amount}</td>
              <td>{b.outstanding}</td>
              <td>{b.status}</td>
              <td>
                <Form.Select
                  value={b.status}
                  onChange={e => handleStatusChange(b.bill_id, e.target.value)}
                  size="sm"
                >
                  <option value="Unpaid">Unpaid</option>
                  <option value="Partially Paid">Partially Paid</option>
                  <option value="Paid">Paid</option>
                  <option value="Cancelled">Cancelled</option>
                </Form.Select>
                <Button variant="danger" size="sm" onClick={() => handleDelete(b.bill_id)}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Generate Bill</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleGenerate}>
            <Form.Group className="mb-2">
              <Form.Label>Meter</Form.Label>
              <Form.Select name="meter_id" value={formData.meter_id} onChange={handleChange} required>
                <option value="">Select Meter</option>
                {meters.map(m => (
                  <option key={m.meter_id} value={m.meter_id}>{m.meter_number} ({m.customer_name})</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Reading Date</Form.Label>
              <Form.Control type="date" name="reading_date" value={formData.reading_date} onChange={handleChange} required />
            </Form.Group>
            <Button type="submit">Generate</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Bills;
