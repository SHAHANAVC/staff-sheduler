import React, { useEffect, useState } from "react";
import "./Managedepartment.css";
import { Modal, Button, Form, Card } from "react-bootstrap";
import api from "../../api";

function Managedepartment() {
  const [showModal, setShowModal] = useState(false);
  const [deptName, setDeptName] = useState("");
  const [error, setError] = useState("");
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await api.get("/admin/department");
      setDepartments(res.data);
    } catch {
      alert("Failed to load departments");
    }
  };

  const handleClose = () => {
    setDeptName("");
    setError("");
    setShowModal(false);
  };

  const handleSubmit = async () => {
    if (!deptName.trim()) {
      setError("Department name is required");
      return;
    }

    try {
      await api.post("/admin/addDep", { deptName });

      setDepartments([
        ...departments,
        { DepartmentName: deptName, _id: Date.now() },
      ]);

      handleClose();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add department");
    }
  };

  return (
    <div className="page-container">
      {/* HEADER */}
      <div className="dept-header">
        <h1>Manage Departments</h1>
        <Button className="add-btn" onClick={() => setShowModal(true)}>
          + Add Department
        </Button>
      </div>

      {/* LIST */}
      <div className="dept-grid">
        {departments.length === 0 ? (
          <p className="empty-text">No departments available</p>
        ) : (
          departments.map((dept) => (
            <Card key={dept._id} className="dept-card shadow-sm">
              <Card.Body>
                <Card.Title className="text-white">{dept.DepartmentName}</Card.Title>
              </Card.Body>
            </Card>
          ))
        )}
      </div>

      {/* MODAL */}
      <Modal show={showModal} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Department</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Department Name</Form.Label>
              <Form.Control
                type="text"
                value={deptName}
                placeholder="Eg. Marketing"
                onChange={(e) => {
                  setDeptName(e.target.value);
                  setError("");
                }}
              />
              {error && <small className="text-danger">{error}</small>}
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleSubmit}>
            Add
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default Managedepartment;
