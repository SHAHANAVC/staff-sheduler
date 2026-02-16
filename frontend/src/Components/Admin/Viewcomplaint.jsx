import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Badge, Card, Spinner, Alert } from 'react-bootstrap';
import api from "../../api";
import { ChatLeftDots, Person, Building, Calendar3, Trash } from "react-bootstrap-icons";

function Viewcomplaint() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [replyText, setReplyText] = useState("");
  const adminId = localStorage.getItem("commonid");

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/complaints/${adminId}`);
      setComplaints(res.data.complaints || []);
      setError(null);
    } catch (err) {
      console.error("Fetch Complaints Error:", err);
      setError("Failed to fetch complaints. Ensure you have admin access.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminId && adminId !== "null") {
      fetchComplaints();
    } else {
      setError("Admin session not found. Please log out and log in again.");
    }
  }, [adminId]);

  const handleOpen = (complaint) => {
    setSelectedComplaint(complaint);
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedComplaint(null);
  };

  const handleSubmit = async () => {
    // In a real app, we would send the reply to the backend
    console.log("Reply Sent for:", selectedComplaint?._id, "Message:", replyText);
    alert("Reply functionality is not yet fully implemented in backend, but message logged: " + replyText);
    setReplyText("");
    handleClose();
  };

  return (
    <div className="mainmanager pt-4">
      <div className="container pt-4 pb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="hd1 mb-0">Staff Complaints</h1>
            <p className="text-muted">Review and respond to issues raised by staff members</p>
          </div>
          <Button variant="outline-primary" onClick={fetchComplaints} disabled={loading}>
            {loading ? <Spinner animation="border" size="sm" /> : "Refresh"}
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Card className="shadow-sm border-0 rounded-4 overflow-hidden">
          <Card.Body className="p-0">
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2">Loading complaints...</p>
              </div>
            ) : complaints.length > 0 ? (
              <table className="table my-table mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="px-4 py-3 border-0">Staff</th>
                    <th className="py-3 border-0">Department</th>
                    <th className="py-3 border-0">Complaint</th>
                    <th className="py-3 border-0">Status</th>
                    <th className="px-4 py-3 border-0 text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c) => (
                    <tr key={c._id} className="align-middle border-bottom">
                      <td className="px-4 py-3 border-0">
                        <div className="d-flex align-items-center">
                          <div className="avatar-circle bg-light text-primary me-2" style={{ width: '30px', height: '30px', fontSize: '0.8rem' }}>
                            <Person />
                          </div>
                          <span className="fw-medium">{c.staffId?.name || "Unknown"}</span>
                        </div>
                      </td>
                      <td className="py-3 border-0">
                        <div className="d-flex align-items-center text-muted">
                          <Building className="me-2" size={14} />
                          {c.depId?.DepartmentName || "N/A"}
                        </div>
                      </td>
                      <td className="py-3 border-0">
                        <div className="text-truncate" style={{ maxWidth: "250px" }} title={c.complaint}>
                          {c.complaint}
                        </div>
                      </td>
                      <td className="py-3 border-0">
                        <Badge bg={c.status === "Pending" ? "warning" : "success"} className="rounded-pill">
                          {c.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 border-0 text-end">
                        <Button
                          variant="primary"
                          size="sm"
                          className="rounded-pill px-3 shadow-none border-0"
                          style={{ backgroundColor: "#4f46e5" }}
                          onClick={() => handleOpen(c)}
                        >
                          <ChatLeftDots className="me-2" /> Reply
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-5">
                <div className="display-4 text-muted opacity-25 mb-3">
                  <ChatLeftDots />
                </div>
                <h5>No complaints found</h5>
                <p className="text-muted">Great! There are no outstanding issues from staff.</p>
              </div>
            )}
          </Card.Body>
        </Card>

        {/* MODAL */}
        <Modal show={showModal} onHide={handleClose} centered className="rounded-4">
          <Modal.Header closeButton className="border-0 bg-light">
            <Modal.Title className="h5 fw-bold">Reply to {selectedComplaint?.staffId?.name}'s Complaint</Modal.Title>
          </Modal.Header>
          <Modal.Body className="p-4">
            <div className="mb-4 p-3 bg-light rounded-3 border-start border-primary border-4">
              <p className="mb-1 text-muted small fw-bold text-uppercase">Original Complaint</p>
              <p className="mb-0 text-dark">{selectedComplaint?.complaint}</p>
            </div>
            <Form>
              <Form.Group>
                <Form.Label className="fw-medium">Your Response</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your official response here..."
                  className="rounded-3 border-2 shadow-none"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer className="border-0 p-4 pt-0">
            <Button variant="light" onClick={handleClose} className="rounded-pill px-4">
              Discard
            </Button>
            <Button variant="primary" onClick={handleSubmit} className="rounded-pill px-4 shadow-sm" style={{ backgroundColor: "#4f46e5" }}>
              Send Response
            </Button>
          </Modal.Footer>
        </Modal>
      </div>

      <style>{`
        .rounded-4 { border-radius: 1.25rem !important; }
        .avatar-circle { border-radius: 50%; display: flex; align-items: center; justify-content: center; }
        .hd1 { font-weight: 800; color: #1e293b; font-size: 1.75rem; }
      `}</style>
    </div>
  );
}

export default Viewcomplaint;
