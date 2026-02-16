import React, { useEffect, useState, useMemo } from "react";
import {
  Button, Table, Modal, Form, Card, Badge, Tabs, Tab,
  Row, Col, Spinner, Alert, Dropdown, Tooltip, OverlayTrigger,
  ButtonGroup, ListGroup
} from "react-bootstrap";
import {
  PlusCircle, People, Calendar, Clock, Trash, Eye,
  PersonPlus, XCircle, CheckCircleFill, CalendarCheck,
  InfoCircle, ArrowClockwise, ChevronLeft, ChevronRight
} from "react-bootstrap-icons";
import api from "../../api";
import "./Manageshift.css";

function Manageshift() {
  const [activeTab, setActiveTab] = useState("templates");
  const [shifts, setShifts] = useState([]);
  const [staffs, setStaffs] = useState([]);
  const [assignedShifts, setAssignedShifts] = useState([]);
  const [loading, setLoading] = useState({ shifts: false, assignments: false, staff: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // States for Templates
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [shiftForm, setShiftForm] = useState({ shiftName: "", startTime: "", endTime: "" });

  // States for Scheduler
  const [selectedShift, setSelectedShift] = useState("");
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [dateRange, setDateRange] = useState({
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  // States for History & Filtering
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const departmentId = localStorage.getItem("departmentId");
  const managerId = localStorage.getItem("managerId");

  /* ===================== DATA FETCHING ===================== */

  const fetchData = async () => {
    if (!departmentId || !managerId) {
      setError("Session expired. Please log in again.");
      return;
    }
    setLoading({ shifts: true, assignments: true, staff: true });
    try {
      const [shiftRes, staffRes, assignRes] = await Promise.all([
        api.get(`/shift/by-department/${departmentId}`),
        api.get(`/staffs/by-manager/${managerId}`),
        api.get(`/shift/assign/${departmentId}`)
      ]);
      setShifts(shiftRes.data.shifts || []);
      setStaffs(staffRes.data.staffs || []);
      setAssignedShifts(assignRes.data.assignments || []);
      setError(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Failed to sync data with server.");
    } finally {
      setLoading({ shifts: false, assignments: false, staff: false });
    }
  };

  useEffect(() => {
    fetchData();
  }, [departmentId, managerId]);

  /* ===================== HANDLERS: TEMPLATES ===================== */

  const handleShiftSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/shift/add", { ...shiftForm, departmentId });
      alert("Shift template created!");
      setShowShiftModal(false);
      setShiftForm({ shiftName: "", startTime: "", endTime: "" });
      fetchData();
    } catch (err) {
      alert("Failed to create shift template.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteShift = async (id) => {
    if (!window.confirm("Delete this template? Existing assignments will remain but can't be reused.")) return;
    try {
      await api.delete(`/shift/${id}`);
      fetchData();
    } catch (err) {
      alert("Failed to delete template.");
    }
  };

  /* ===================== HANDLERS: SCHEDULER ===================== */

  const toggleStaffSelection = (id) => {
    setSelectedStaff(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleAssignSubmit = async () => {
    if (!selectedShift || selectedStaff.length === 0) {
      alert("Please select a shift and at least one staff member.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/shift/assign", {
        shiftId: selectedShift,
        staffIds: selectedStaff,
        startDate: dateRange.start,
        endDate: dateRange.end,
        managerId
      });
      alert(res.data.message || "Assignments deployed!");
      setSelectedStaff([]);
      fetchData();
      setActiveTab("history");
    } catch (err) {
      const msg = err.response?.data?.message || "Assignment failed.";
      const detail = err.response?.data?.errors?.join("\n") || "";
      alert(`${msg}\n${detail}`);
    } finally {
      setSubmitting(false);
    }
  };

  /* ===================== HANDLERS: HISTORY ===================== */

  const handleDeleteAssignment = async (id) => {
    if (!window.confirm("Cancel this specific assignment?")) return;
    try {
      await api.delete(`/shift/assignment/${id}`);
      fetchData();
    } catch (err) {
      alert("Failed to remove assignment.");
    }
  };

  /* ===================== HELPERS ===================== */

  const filteredAssignments = useMemo(() => {
    return assignedShifts.filter(a => {
      const sName = a.staff?.name?.toLowerCase() || "";
      const shName = a.shift?.shiftName?.toLowerCase() || "";
      return sName.includes(searchTerm.toLowerCase()) || shName.includes(searchTerm.toLowerCase());
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [assignedShifts, searchTerm]);

  const paginatedAssignments = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAssignments.slice(start, start + itemsPerPage);
  }, [filteredAssignments, currentPage]);

  const isToday = (dateStr) => new Date(dateStr).toDateString() === new Date().toDateString();
  const isPast = (dateStr) => new Date(dateStr) < new Date().setHours(0, 0, 0, 0);

  /* ===================== UI COMPONENTS ===================== */

  return (
    <div className="shift-hub-root py-4 animate__animated animate__fadeIn">
      <div className="d-flex justify-content-between align-items-end mb-4 px-2">
        <div>
          <h2 className="fw-bold mb-1 text-dark">Shift Management Hub</h2>
          <p className="text-secondary mb-0">Unify templates, scheduling, and coverage tracking</p>
        </div>
        <div className="stats-mini d-none d-md-flex gap-3">
          <div className="stat-pill">
            <small>TEMPLATES</small>
            <strong>{shifts.length}</strong>
          </div>
          <div className="stat-pill active">
            <small>TODAY'S COVERAGE</small>
            <strong>{assignedShifts.filter(a => isToday(a.date)).length} Staff</strong>
          </div>
        </div>
      </div>

      {error && <Alert variant="danger" className="rounded-4 border-0 shadow-sm mx-2 mb-4">{error}</Alert>}

      <Card className="border-0 shadow-sm rounded-4 overflow-hidden hub-card">
        <Card.Body className="p-0">
          <Tabs
            id="shift-tabs"
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="hub-tabs border-bottom"
            fill
          >
            {/* TABS DEFINITION */}
            <Tab eventKey="templates" title={<span><Clock className="me-2" />Templates</span>}>
              <div className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="fw-bold mb-0">Manage Shift Timeframes</h5>
                  <Button variant="primary" onClick={() => setShowShiftModal(true)} className="rounded-pill px-4 shadow-sm">
                    <PlusCircle className="me-2" />Create Template
                  </Button>
                </div>

                <Row className="g-3">
                  {shifts.map(s => (
                    <Col md={6} lg={4} key={s._id}>
                      <Card className="template-card border-0 shadow-sm rounded-4 h-100 transition-all">
                        <Card.Body className="p-4">
                          <div className="d-flex justify-content-between align-items-start mb-3">
                            <div className="icon-box bg-soft-primary rounded-circle">
                              <CalendarCheck size={20} />
                            </div>
                            <Button variant="link" className="text-danger p-0 shadow-none" onClick={() => handleDeleteShift(s._id)}>
                              <Trash size={18} />
                            </Button>
                          </div>
                          <h6 className="fw-bold mb-1 text-dark">{s.shiftName}</h6>
                          <p className="text-muted small mb-0">
                            <strong>{s.startTime}</strong> — <strong>{s.endTime}</strong>
                          </p>
                        </Card.Body>
                        <Card.Footer className="bg-transparent border-0 pt-0 pb-4 px-4 text-end">
                          <Button variant="outline-primary" size="sm" className="rounded-pill px-3" onClick={() => { setSelectedShift(s._id); setActiveTab("scheduler"); }}>
                            Use in Scheduler
                          </Button>
                        </Card.Footer>
                      </Card>
                    </Col>
                  ))}
                  {shifts.length === 0 && (
                    <div className="text-center py-5 w-100">
                      <Clock size={48} className="text-muted opacity-25 mb-3" />
                      <p className="text-muted">No templates found. Create one to start scheduling.</p>
                    </div>
                  )}
                </Row>
              </div>
            </Tab>

            <Tab eventKey="scheduler" title={<span><PersonPlus className="me-2" />Scheduler</span>}>
              <div className="p-4 animate__animated animate__fadeIn">
                <Row className="g-4">
                  <Col lg={7}>
                    <h5 className="fw-bold mb-4">Deploy Assignments</h5>
                    <Card className="border-light shadow-none rounded-4 bg-light bg-opacity-50 p-4 mb-4">
                      <Form.Group className="mb-4">
                        <Form.Label className="fw-bold small text-uppercase opacity-75">1. Select Template</Form.Label>
                        <Form.Select
                          className="rounded-3 py-2 border-2 shadow-none"
                          value={selectedShift}
                          onChange={(e) => setSelectedShift(e.target.value)}
                        >
                          <option value="">-- Choose from Templates --</option>
                          {shifts.map(s => <option key={s._id} value={s._id}>{s.shiftName} ({s.startTime}-{s.endTime})</option>)}
                        </Form.Select>
                      </Form.Group>

                      <Form.Label className="fw-bold small text-uppercase opacity-75">2. Set Date Range</Form.Label>
                      <Row className="g-2 mb-4">
                        <Col md={6}>
                          <Form.Control
                            type="date"
                            className="rounded-3 border-2 shadow-none"
                            value={dateRange.start}
                            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                          />
                        </Col>
                        <Col md={6}>
                          <Form.Control
                            type="date"
                            className="rounded-3 border-2 shadow-none"
                            value={dateRange.end}
                            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                          />
                        </Col>
                      </Row>

                      <div className="notice-box p-3 rounded-4 bg-white border small">
                        <InfoCircle className="text-primary me-2" /> Overlap protection is active for all selected staff.
                      </div>
                    </Card>

                    <h5 className="fw-bold mb-3">3. Pick Your Team</h5>
                    <div className="staff-grid-container p-1" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                      <Row className="g-2">
                        {staffs.map(staff => (
                          <Col sm={6} key={staff._id}>
                            <div
                              className={`staff-selector-pill p-2 rounded-pill border d-flex align-items-center transition-all ${selectedStaff.includes(staff._id) ? 'active border-primary shadow-sm' : 'bg-white opacity-75'}`}
                              onClick={() => toggleStaffSelection(staff._id)}
                              style={{ cursor: 'pointer' }}
                            >
                              <div className={`avatar-mini me-2 border ${selectedStaff.includes(staff._id) ? 'bg-primary text-white border-primary' : 'bg-light text-muted'}`}>
                                {staff.name?.charAt(0)}
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <p className="mb-0 fw-bold small text-truncate">{staff.name}</p>
                              </div>
                              {selectedStaff.includes(staff._id) && <CheckCircleFill className="text-primary me-2 shadow-sm" />}
                            </div>
                          </Col>
                        ))}
                      </Row>
                    </div>
                  </Col>

                  <Col lg={5}>
                    <Card className="border-0 rounded-4 bg-dark text-white p-4 sticky-top shadow-lg" style={{ top: '20px' }}>
                      <h6 className="text-uppercase fw-bold text-primary mb-4" style={{ letterSpacing: '2px', fontSize: '0.7rem' }}>Deployment Summary</h6>
                      <div className="mb-4">
                        <div className="sum-row mb-3">
                          <span className="text-white-50">Shift:</span>
                          <span className="fw-bold">{shifts.find(s => s._id === selectedShift)?.shiftName || "Not Selected"}</span>
                        </div>
                        <div className="sum-row mb-3">
                          <span className="text-white-50">Duration:</span>
                          <span className="fw-bold">{dateRange.start} to {dateRange.end}</span>
                        </div>
                        <div className="sum-row">
                          <span className="text-white-50">Team Size:</span>
                          <span className="fw-bold text-primary fs-4">{selectedStaff.length}</span>
                        </div>
                      </div>
                      <Button
                        variant="primary"
                        className="w-100 py-3 rounded-pill fw-bold border-0 shadow-sm mt-2"
                        style={{ backgroundColor: '#4f46e5' }}
                        disabled={submitting || !selectedShift || selectedStaff.length === 0}
                        onClick={handleAssignSubmit}
                      >
                        {submitting ? <Spinner animation="border" size="sm" /> : "Deploy Assignment"}
                      </Button>
                      <p className="text-center mt-3 small opacity-50 mb-0">All changes are immediate and staff will be notified.</p>
                    </Card>
                  </Col>
                </Row>
              </div>
            </Tab>

            <Tab eventKey="history" title={<span><Calendar className="me-2" />History</span>}>
              <div className="p-4">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                  <h5 className="fw-bold mb-0">Record Log</h5>
                  <Form.Control
                    placeholder="Filter by staff or shift name..."
                    className="rounded-pill px-4 border shadow-none"
                    style={{ maxWidth: '300px' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="table-responsive rounded-4 border overflow-hidden">
                  <Table hover className="mb-0 align-middle hub-table">
                    <thead className="bg-light">
                      <tr>
                        <th className="px-4 border-0">STAFF</th>
                        <th className="border-0">SHIFT TYPE</th>
                        <th className="border-0">DATE</th>
                        <th className="border-0">STATUS</th>
                        <th className="px-4 border-0 text-end">ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedAssignments.map(a => (
                        <tr key={a._id} className="assignment-row">
                          <td className="px-4 py-3">
                            <div className="d-flex align-items-center">
                              <div className="avatar-mini me-2 bg-soft-primary text-primary fw-bold">
                                {a.staff?.name?.charAt(0)}
                              </div>
                              <div>
                                <strong className="d-block">{a.staff?.name || "Unknown"}</strong>
                                <small className="text-muted">{a.staff?.email || "No email"}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <Badge bg="primary" className="rounded-pill px-3 shadow-none border-0" style={{ backgroundColor: '#4f46e5' }}>
                              {a.shift?.shiftName || "Deleted Template"}
                            </Badge>
                          </td>
                          <td className="small fw-medium">
                            {new Date(a.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                          </td>
                          <td>
                            {isToday(a.date) ? <Badge bg="success" className="rounded-pill p-2"><div className="pulse-dot me-1"></div>ACTIVE</Badge> :
                              isPast(a.date) ? <Badge bg="light" text="muted" className="rounded-pill border">PAST</Badge> :
                                <Badge bg="info" className="rounded-pill">UPCOMING</Badge>}
                          </td>
                          <td className="px-4 text-end">
                            <Button variant="link" className="text-danger p-0 shadow-none" onClick={() => handleDeleteAssignment(a._id)}>
                              <XCircle />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  {filteredAssignments.length === 0 && (
                    <div className="text-center py-5">
                      <People size={48} className="text-muted opacity-25 mb-3" />
                      <p className="text-muted">No assignments found matching your criteria.</p>
                    </div>
                  )}
                </div>

                {filteredAssignments.length > itemsPerPage && (
                  <div className="d-flex justify-content-center mt-4">
                    <ButtonGroup size="sm">
                      <Button variant="light" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}><ChevronLeft /></Button>
                      <Button variant="light" className="px-3" disabled>Page {currentPage}</Button>
                      <Button variant="light" disabled={currentPage * itemsPerPage >= filteredAssignments.length} onClick={() => setCurrentPage(p => p + 1)}><ChevronRight /></Button>
                    </ButtonGroup>
                  </div>
                )}
              </div>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      {/* CREATE SHIFT MODAL */}
      <Modal show={showShiftModal} onHide={() => setShowShiftModal(false)} centered className="hub-modal">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold">New Shift Template</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleShiftSubmit}>
          <Modal.Body className="pt-4">
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Shift Name</Form.Label>
              <Form.Control
                required
                placeholder="e.g. Morning Overtime"
                className="rounded-3 border-2"
                value={shiftForm.shiftName}
                onChange={(e) => setShiftForm({ ...shiftForm, shiftName: e.target.value })}
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-medium">Start Time</Form.Label>
                  <Form.Control
                    type="time"
                    required
                    className="rounded-3 border-2"
                    value={shiftForm.startTime}
                    onChange={(e) => setShiftForm({ ...shiftForm, startTime: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-medium">End Time</Form.Label>
                  <Form.Control
                    type="time"
                    required
                    className="rounded-3 border-2"
                    value={shiftForm.endTime}
                    onChange={(e) => setShiftForm({ ...shiftForm, endTime: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0 pb-4 justify-content-center">
            <Button variant="light" onClick={() => setShowShiftModal(false)} className="rounded-pill px-4 mx-2">Cancel</Button>
            <Button variant="primary" type="submit" className="rounded-pill px-4 mx-2 shadow-sm" disabled={submitting}>
              {submitting ? <Spinner animation="border" size="sm" /> : "Save Template"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <style>{`
        .shift-hub-root { max-width: 1300px; margin: 0 auto; padding: 0 15px; }
        .hub-tabs .nav-link { 
          padding: 1.25rem; 
          border: none !important; 
          color: #64748b; 
          font-weight: 600; 
          transition: all 0.2s ease;
          border-bottom: 3px solid transparent !important;
        }
        .hub-tabs .nav-link.active { 
          color: #4f46e5; 
          background: transparent !important;
          border-bottom: 3px solid #4f46e5 !important;
        }
        .stat-pill { background: white; padding: 8px 16px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); display: flex; flex-direction: column; text-align: right; }
        .stat-pill small { font-size: 0.65rem; color: #94a3b8; font-weight: 800; letter-spacing: 0.5px; }
        .stat-pill.active strong { color: #10b981; }
        .bg-soft-primary { background-color: #eef2ff; color: #4f46e5; }
        .icon-box { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; }
        .template-card:hover { transform: translateY(-5px); box-shadow: 0 10px 25px rgba(0,0,0,0.1) !important; }
        .staff-selector-pill { border-color: #e2e8f0; transition: all 0.2s ease; }
        .staff-selector-pill:hover { border-color: #4f46e5; background: #f8fafc; }
        .staff-selector-pill.active { background: #eef2ff; }
        .avatar-mini { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.8rem; }
        .sum-row { display: flex; justify-content: space-between; align-items: center; }
        .pulse-dot { width: 8px; height: 8px; background: #fff; border-radius: 50%; display: inline-block; animation: pulse 1.5s infinite; }
        @keyframes pulse { 0% { transform: scale(0.95); opacity: 0.7; } 70% { transform: scale(1.2); opacity: 1; } 100% { transform: scale(0.95); opacity: 0.7; } }
        .transition-all { transition: all 0.3s ease; }
        .hub-table th { font-size: 0.7rem; letter-spacing: 1px; color: #94a3b8; padding: 1rem 1.5rem; }
        .hub-modal .modal-content { border-radius: 1.5rem; border: none; }
      `}</style>
    </div>
  );
}

export default Manageshift;