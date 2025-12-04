import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form } from 'react-bootstrap';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    bill_id: '',
    payment_date: '',
    amount: '',
    method: 'Cash',
    reference: '',
    received_by: ''
  });

  // Fetch all payments
  const fetchPayments = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/payments');
      setPayments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/payments', formData);
      fetchPayments();
      setShowModal(false);
      setFormData({
        bill_id: '',
        payment_date: '',
        amount: '',
        method: 'Cash',
        reference: '',
        received_by: ''
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Payments</h2>
      <Button className="mb-3" onClick={() => setShowModal(true)}>Add Payment</Button>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Bill Number</th>
            <th>Customer</th>
            <th>Payment Date</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Reference</th>
            <th>Received By</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(p => (
            <tr key={p.payment_id}>
              <td>{p.payment_id}</td>
              <td>{p.bill_number}</td>
              <td>{p.customer_name}</td>
              <td>{p.payment_date}</td>
              <td>{p.amount}</td>
              <td>{p.method}</td>
              <td>{p.reference}</td>
              <td>{p.received_by}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-2">
              <Form.Label>Bill ID</Form.Label>
              <Form.Control type="number" name="bill_id" value={formData.bill_id} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Payment Date</Form.Label>
              <Form.Control type="date" name="payment_date" value={formData.payment_date} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Amount</Form.Label>
              <Form.Control type="number" step="0.01" name="amount" value={formData.amount} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Method</Form.Label>
              <Form.Select name="method" value={formData.method} onChange={handleChange}>
                <option>Cash</option>
                <option>Card</option>
                <option>Online</option>
                <option>Cheque</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Reference</Form.Label>
              <Form.Control type="text" name="reference" value={formData.reference} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Received By</Form.Label>
              <Form.Control type="text" name="received_by" value={formData.received_by} onChange={handleChange} />
            </Form.Group>
            <Button type="submit">Add Payment</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Payments;
