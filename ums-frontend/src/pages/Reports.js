import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Table, Form, Button } from 'react-bootstrap';

const Reports = () => {
  const [summary, setSummary] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [customerReport, setCustomerReport] = useState([]);

  // Fetch summary report
  const fetchSummary = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/reports/summary');
      setSummary(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  // Fetch customer report
  const fetchCustomerReport = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.get(`http://localhost:5000/api/reports/customer/${customerId}`);
      setCustomerReport(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Reports</h2>

      <h4 className="mt-4">Summary by Utility Type</h4>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Utility Type</th>
            <th>Total Meters</th>
            <th>Total Consumption</th>
            <th>Total Billed</th>
            <th>Total Paid</th>
            <th>Total Outstanding</th>
          </tr>
        </thead>
        <tbody>
          {summary.map((s, index) => (
            <tr key={index}>
              <td>{s.utility_type}</td>
              <td>{s.total_meters}</td>
              <td>{s.total_consumption}</td>
              <td>{s.total_billed}</td>
              <td>{s.total_paid}</td>
              <td>{s.total_outstanding}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h4 className="mt-4">Customer-wise Report</h4>
      <Form onSubmit={fetchCustomerReport} className="mb-3">
        <Form.Group className="mb-2">
          <Form.Label>Customer ID</Form.Label>
          <Form.Control type="number" value={customerId} onChange={e => setCustomerId(e.target.value)} required />
        </Form.Group>
        <Button type="submit">Fetch Report</Button>
      </Form>

      {customerReport.length > 0 && (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Utility Type</th>
              <th>Meter Number</th>
              <th>Total Consumption</th>
              <th>Total Billed</th>
              <th>Total Paid</th>
              <th>Total Outstanding</th>
            </tr>
          </thead>
          <tbody>
            {customerReport.map((r, index) => (
              <tr key={index}>
                <td>{r.customer_name}</td>
                <td>{r.utility_type}</td>
                <td>{r.meter_number}</td>
                <td>{r.total_consumption}</td>
                <td>{r.total_billed}</td>
                <td>{r.total_paid}</td>
                <td>{r.total_outstanding}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
};

export default Reports;
