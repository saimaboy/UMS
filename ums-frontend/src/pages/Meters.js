import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Button, Modal, Form } from "react-bootstrap";

const Meters = () => {
  const [meters, setMeters] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [utilityTypes, setUtilityTypes] = useState([]);
  const [show, setShow] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    meter_id: "",
    meter_number: "",
    customer_id: "",
    utility_type_id: "",
    installation_date: "",
    status: "Active",
    notes: ""
  });

  const fetchMeters = () => {
    axios.get("http://localhost:5000/api/meters")
      .then(res => setMeters(res.data))
      .catch(err => console.error(err));
  };

  const fetchDropdowns = () => {
    axios.get("http://localhost:5000/api/customers")
      .then(res => setCustomers(res.data));
    axios.get("http://localhost:5000/api/utility-types")
      .then(res => setUtilityTypes(res.data));
  };

  useEffect(() => {
    fetchMeters();
    fetchDropdowns();
  }, []);

  const handleShow = () => {
    setEditMode(false);
    setForm({ meter_number: "", customer_id: "", utility_type_id: "", installation_date: "", status: "Active", notes: "" });
    setShow(true);
  };

  const handleClose = () => setShow(false);

  const handleSave = () => {
    if (editMode) {
      axios.put(`http://localhost:5000/api/meters/${form.meter_id}`, form)
        .then(() => { fetchMeters(); handleClose(); });
    } else {
      axios.post("http://localhost:5000/api/meters", form)
        .then(() => { fetchMeters(); handleClose(); });
    }
  };

  const handleEdit = (meter) => {
    setEditMode(true);
    setForm(meter);
    setShow(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure?")) {
      axios.delete(`http://localhost:5000/api/meters/${id}`)
        .then(() => fetchMeters());
    }
  };

  return (
    <div>
      <h2 className="mb-3">Meters</h2>
      <Button variant="primary" onClick={handleShow}>Add Meter</Button>

      <Table striped bordered hover className="mt-3">
        <thead>
          <tr>
            <th>ID</th>
            <th>Meter Number</th>
            <th>Customer</th>
            <th>Utility Type</th>
            <th>Installation Date</th>
            <th>Status</th>
            <th>Notes</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {meters.map(m => (
            <tr key={m.meter_id}>
              <td>{m.meter_id}</td>
              <td>{m.meter_number}</td>
              <td>{m.customer_name}</td>
              <td>{m.utility_type}</td>
              <td>{m.installation_date ? new Date(m.installation_date).toLocaleDateString() : ""}</td>
              <td>{m.status}</td>
              <td>{m.notes}</td>
              <td>
                <Button variant="warning" size="sm" onClick={() => handleEdit(m)}>Edit</Button>{" "}
                <Button variant="danger" size="sm" onClick={() => handleDelete(m.meter_id)}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Add/Edit Modal */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>{editMode ? "Edit Meter" : "Add Meter"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Meter Number</Form.Label>
              <Form.Control 
                value={form.meter_number}
                onChange={(e) => setForm({ ...form, meter_number: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Customer</Form.Label>
              <Form.Select
                value={form.customer_id}
                onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
              >
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c.customer_id} value={c.customer_id}>{c.name}</option>)}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Utility Type</Form.Label>
              <Form.Select
                value={form.utility_type_id}
                onChange={(e) => setForm({ ...form, utility_type_id: e.target.value })}
              >
                <option value="">Select Utility</option>
                {utilityTypes.map(u => <option key={u.utility_type_id} value={u.utility_type_id}>{u.name}</option>)}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Installation Date</Form.Label>
              <Form.Control 
                type="date"
                value={form.installation_date ? form.installation_date.slice(0,10) : ""}
                onChange={(e) => setForm({ ...form, installation_date: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Disconnected">Disconnected</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Notes</Form.Label>
              <Form.Control 
                as="textarea" rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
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

export default Meters;
