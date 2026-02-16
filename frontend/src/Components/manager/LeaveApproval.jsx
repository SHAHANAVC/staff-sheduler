import React, { useState, useEffect } from "react";
import api from "../../api";
import { Button, Table, Card, Badge, Spinner, Alert, Modal, Form } from "react-bootstrap";
import { CheckCircle, XCircle, Clock, Person, CalendarRange, ChatDots, ArrowClockwise } from "react-bootstrap-icons";

function LeaveApproval() {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedLeave, setSelectedLeave] = useState(null);
    const [actionStatus, setActionStatus] = useState(""); // 'Approved' or 'Rejected'

    const managerId = localStorage.getItem("commonid");

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/manager/view-leaves/${managerId}`);
            setLeaves(res.data.leaves || []);
            setError(null);
        } catch (err) {
            console.error("Fetch Leaves Error:", err);
            setError("Failed to fetch leave requests. Ensure you- are logged in as a manager.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (managerId && managerId !== "null") {
            fetchLeaves();
        } else {
            setError("Manager session not found. Please log out and log in again.");
        }
    }, [managerId]);

    const handleActionClick = (leave, status) => {
        setSelectedLeave(leave);
        setActionStatus(status);
        setShowStatusModal(true);
    };

    const updateStatus = async () => {
        try {
            await api.put(`/manager/update-leave/${selectedLeave._id}`, { status: actionStatus });
            alert(`Leave ${actionStatus} successfully!`);
            setShowStatusModal(false);
            fetchLeaves();
        } catch (err) {
            console.error("Update Status Error:", err);
            alert("Failed to update leave status.");
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "Pending": return <Badge bg="warning" className="rounded-pill px-3 shadow-none">Pending</Badge>;
            case "Approved": return <Badge bg="success" className="rounded-pill px-3 shadow-none">Approved</Badge>;
            case "Rejected": return <Badge bg="danger" className="rounded-pill px-3 shadow-none">Rejected</Badge>;
            default: return <Badge bg="secondary" className="rounded-pill px-3 shadow-none">{status}</Badge>;
        }
    };

    return (
        <div className="container py-4 animate__animated animate__fadeIn">
            <header className="mb-4 d-flex justify-content-between align-items-center">
                <div>
                    <h2 className="fw-bold text-dark">Leave Management</h2>
                    <p className="text-muted mb-0">Review and manage staff absence requests</p>
                </div>
                <Button
                    variant="outline-primary"
                    className="rounded-pill px-4 shadow-none"
                    onClick={fetchLeaves}
                    disabled={loading}
                >
                    <ArrowClockwise className={loading ? "spin" : ""} /> Refresh
                </Button>
            </header>

            {error && <Alert variant="danger" className="rounded-3 border-0 shadow-sm">{error}</Alert>}

            <Card className="shadow-sm border-0 rounded-4 overflow-hidden">
                <Card.Body className="p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2 text-muted">Loading requests...</p>
                        </div>
                    ) : leaves.length > 0 ? (
                        <Table hover responsive className="mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="px-4 py-3 border-0 text-muted small fw-bold">STAFF MEMBER</th>
                                    <th className="py-3 border-0 text-muted small fw-bold">DURATION</th>
                                    <th className="py-3 border-0 text-muted small fw-bold">TYPE & REASON</th>
                                    <th className="py-3 border-0 text-muted small fw-bold">STATUS</th>
                                    <th className="px-4 py-3 border-0 text-muted small fw-bold text-end">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaves.map((leave) => (
                                    <tr key={leave._id} className="align-middle border-bottom">
                                        <td className="px-4 py-3 border-0">
                                            <div className="d-flex align-items-center">
                                                <div className="avatar-circle bg-soft-primary me-2">
                                                    <Person />
                                                </div>
                                                <div>
                                                    <p className="mb-0 fw-bold">{leave.staffId?.name || "Unknown"}</p>
                                                    <small className="text-muted">{leave.staffId?.email || ""}</small>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 border-0">
                                            <div className="d-flex flex-column">
                                                <span className="small fw-medium">
                                                    {new Date(leave.startDate).toLocaleDateString()}
                                                </span>
                                                <small className="text-muted">to {new Date(leave.endDate).toLocaleDateString()}</small>
                                            </div>
                                        </td>
                                        <td className="py-3 border-0">
                                            <div>
                                                <Badge bg="info" className="mb-1 rounded-pill">{leave.leaveType}</Badge>
                                                <p className="mb-0 small text-truncate" style={{ maxWidth: '200px' }} title={leave.reason}>
                                                    {leave.reason}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="py-3 border-0">
                                            {getStatusBadge(leave.status)}
                                        </td>
                                        <td className="px-4 py-3 border-0 text-end">
                                            {leave.status === "Pending" ? (
                                                <div className="d-flex gap-2 justify-content-end">
                                                    <Button
                                                        variant="success"
                                                        size="sm"
                                                        className="rounded-circle p-2 shadow-none border-0"
                                                        onClick={() => handleActionClick(leave, "Approved")}
                                                    >
                                                        <CheckCircle />
                                                    </Button>
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        className="rounded-circle p-2 shadow-none border-0"
                                                        onClick={() => handleActionClick(leave, "Rejected")}
                                                    >
                                                        <XCircle />
                                                    </Button>
                                                </div>
                                            ) : (
                                                <span className="text-muted small italic">Processed</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    ) : (
                        <div className="text-center py-5">
                            <CalendarRange className="display-4 text-muted opacity-25 mb-3" />
                            <h5>No leave requests found</h5>
                            <p className="text-muted">Currently there are no leave requests to process.</p>
                        </div>
                    )}
                </Card.Body>
            </Card>

            {/* ACTION MODAL */}
            <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)} centered className="rounded-4">
                <Modal.Header closeButton className="border-0">
                    <Modal.Title className="h5 fw-bold">Confirm Action</Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-center p-4">
                    <div className={`display-4 mb-3 text-${actionStatus === 'Approved' ? 'success' : 'danger'}`}>
                        {actionStatus === 'Approved' ? <CheckCircle /> : <XCircle />}
                    </div>
                    <p className="mb-0">Are you sure you want to <strong>{actionStatus.toLowerCase()}</strong> the leave request for <strong>{selectedLeave?.staffId?.name}</strong>?</p>
                    <p className="text-muted small mt-2">This action cannot be undone once confirmed.</p>
                </Modal.Body>
                <Modal.Footer className="border-0 justify-content-center p-4">
                    <Button variant="light" className="rounded-pill px-4 mx-2" onClick={() => setShowStatusModal(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant={actionStatus === 'Approved' ? 'success' : 'danger'}
                        className="rounded-pill px-4 mx-2 text-white shadow-sm"
                        onClick={updateStatus}
                    >
                        Confirm {actionStatus}
                    </Button>
                </Modal.Footer>
            </Modal>

            <style>{`
        .rounded-4 { border-radius: 1.5rem !important; }
        .bg-soft-primary { background-color: #eef2ff; color: #4f46e5; }
        .avatar-circle { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
        .spin { animation: rotate 1s linear infinite; }
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
}

export default LeaveApproval;
