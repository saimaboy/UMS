import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, Row, Col, Table } from 'react-bootstrap';

const Dashboard = () => {
  const [data, setData] = useState({
    totalCustomers: 0,
    totalMeters: 0,
    totalBills: 0,
    totalPayments: 0,
    recentBills: []
  });

  useEffect(() => {
    axios.get('http://localhost:5000/api/dashboard')
      .then(res => setData(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h2 className="mb-4">Dashboard</h2>

      <Row className="mb-4">
        <Col md={3}>
          <Card bg="primary" text="white" className="mb-2">
            <Card.Body>
              <Card.Title>Total Customers</Card.Title>
              <Card.Text>{data.totalCustomers}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card bg="success" text="white" className="mb-2">
            <Card.Body>
              <Card.Title>Total Meters</Card.Title>
              <Card.Text>{data.totalMeters}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card bg="warning" text="white" className="mb-2">
            <Card.Body>
              <Card.Title>Total Bills</Card.Title>
              <Card.Text>{data.totalBills}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card bg="info" text="white" className="mb-2">
            <Card.Body>
              <Card.Title>Total Payments</Card.Title>
              <Card.Text>{data.totalPayments}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <h4>Recent Bills</h4>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Bill Number</th>
            <th>Customer</th>
            <th>Meter</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data.recentBills.map(bill => (
            <tr key={bill.bill_number}>
              <td>{bill.bill_number}</td>
              <td>{bill.customer_name}</td>
              <td>{bill.meter_number}</td>
              <td>{bill.amount}</td>
              <td>{bill.status}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

export default Dashboard;
