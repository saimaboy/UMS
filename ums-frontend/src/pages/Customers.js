import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Button, Modal, Form } from "react-bootstrap";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [show, setShow] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    customer_id: "",
    name: "",
    address: "",
    phone: "",
    email: ""
  });

  const fetchCustomers = () => {
    axios.get("http://localhost:5000/api/customers")
      .then(res => setCustomers(res.data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleShow = () => {
    setEditMode(false);
    setForm({ name: "", address: "", phone: "", email: "" });
    setShow(true);
  };

  const handleClose = () => setShow(false);

  const handleSave = () => {
    if (editMode) {
      axios.put(`http://localhost:5000/api/customers/${form.customer_id}`, form)
        .then(() => {
          fetchCustomers();
          handleClose();
        });
    } else {
      axios.post("http://localhost:5000/api/customers", form)
        .then(() => {
          fetchCustomers();
          handleClose();
        });
    }
  };

  const handleEdit = (customer) => {
    setEditMode(true);
    setForm(customer);
    setShow(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure?")) {
      axios.delete(`http://localhost:5000/api/customers/${id}`)
        .then(() => fetchCustomers());
    }
  };

  return (
    <div>
      <h2 className="mb-3">Customers</h2>
      <Button variant="primary" onClick={handleShow}>Add Customer</Button>

      <Table striped bordered hover className="mt-3">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Address</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Created</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(c => (
            <tr key={c.customer_id}>
              <td>{c.customer_id}</td>
              <td>{c.name}</td>
              <td>{c.address}</td>
              <td>{c.phone}</td>
              <td>{c.email}</td>
              <td>{new Date(c.created_at).toLocaleDateString()}</td>
              <td>
                <Button variant="warning" size="sm" onClick={() => handleEdit(c)}>Edit</Button>{" "}
                <Button variant="danger" size="sm" onClick={() => handleDelete(c.customer_id)}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Add/Edit Modal */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>{editMode ? "Edit Customer" : "Add Customer"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Name</Form.Label>
              <Form.Control 
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Address</Form.Label>
              <Form.Control 
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Phone</Form.Label>
              <Form.Control 
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Email</Form.Label>
              <Form.Control 
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>Close</Button>
          <Button variant="primary" onClick={handleSave}>
            {editMode ? "Update" : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>

    </div>
  );
};

export default Customers;
