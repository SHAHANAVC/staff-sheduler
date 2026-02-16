import React, { useState, useEffect } from 'react';
import api from "../../api";
import { Table, Badge, Card, Spinner, Alert, Form, Row, Col, InputGroup, Tabs, Tab } from 'react-bootstrap';
import { Search, Calendar3, Building, Clock, InfoCircle, People, CheckCircleFill } from "react-bootstrap-icons";

function Viewshift() {
  const [activeTab, setActiveTab] = useState("templates");
  const [shifts, setShifts] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === "templates" ? "/admin/all-shifts" : "/admin/all-assignments";
      const res = await api.get(endpoint);

      if (activeTab === "templates") {
        setShifts(res.data.shifts || []);
      } else {
        setAssignments(res.data.assignments || []);
      }
      setError(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(`Failed to load ${activeTab} from the server`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const filteredShifts = shifts.filter(s =>
    s.shiftName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.department?.DepartmentName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAssignments = assignments.filter(a => {
    const sTerm = searchTerm.toLowerCase();

    // Basic fields
    const staffMatch = a.staff?.name?.toLowerCase().includes(sTerm) ||
      a.staff?.email?.toLowerCase().includes(sTerm);
    const shiftMatch = a.shift?.shiftName?.toLowerCase().includes(sTerm);
    const deptMatch = a.department?.DepartmentName?.toLowerCase().includes(sTerm);

    // Advanced Date match (handles "feb-12", "feb 12", "12-02", etc.)
    const dateObj = new Date(a.date);
    const dateStr = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).toLowerCase();
    const fullDateStr = dateObj.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }).toLowerCase();

    const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const monthIndex = dateObj.getMonth();
    const shortMonth = monthNames[monthIndex];
    const day = dateObj.getDate();

    const customDateFormats = [
      `${shortMonth}-${day}`, // feb-12
      `${shortMonth} ${day}`, // feb 12
      `${day}-${monthIndex + 1}`, // 12-2
      `${monthIndex + 1}-${day}`  // 2-12
    ];

    const dateMatch = dateStr.includes(sTerm) ||
      fullDateStr.includes(sTerm) ||
      customDateFormats.some(f => f.includes(sTerm));

    return staffMatch || shiftMatch || deptMatch || dateMatch;
  });

  return (
    <div className='mainmanager pt-4 animate__animated animate__fadeIn'>
      <div className='container pt-4 pb-5'>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
          <div>
            <h1 className="hd1 mb-1">Shift Management Hub</h1>
            <p className="text-muted mb-0">Track shift configurations and daily staff duty roster nationwide</p>
          </div>
          <div style={{ maxWidth: '350px' }}>
            <InputGroup className="bg-white rounded-pill shadow-sm overflow-hidden border">
              <InputGroup.Text className="bg-transparent border-0 ps-3">
                <Search className="text-muted" />
              </InputGroup.Text>
              <Form.Control
                placeholder={`Search ${activeTab}...`}
                className="border-0 shadow-none px-2 py-2"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </div>
        </div>

        {error && <Alert variant="danger" className="rounded-4 border-0 shadow-sm">{error}</Alert>}

        <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
          <Card.Body className="p-0">
            <Tabs
              activeKey={activeTab}
              onSelect={(k) => { setActiveTab(k); setSearchTerm(""); }}
              className="hub-tabs border-bottom"
              fill
            >
              <Tab eventKey="templates" title={<span><Calendar3 className="me-2" />Shift Templates</span>}>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 hub-table">
                    <thead className="bg-light">
                      <tr>
                        <th className="px-4 py-3 text-muted small fw-bold">TEMPLATE</th>
                        <th className="py-3 text-muted small fw-bold">DEPARTMENT</th>
                        <th className="py-3 text-muted small fw-bold text-center">TIME WINDOW</th>
                        <th className="py-3 text-muted small fw-bold text-center">STATUS</th>
                        <th className="px-4 py-3 text-muted small fw-bold text-end">INFO</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan="5" className="text-center py-5"><Spinner animation="border" variant="primary" /></td></tr>
                      ) : filteredShifts.length > 0 ? (
                        filteredShifts.map((s) => (
                          <tr key={s._id} className="border-bottom">
                            <td className="px-4 py-3">
                              <div className="d-flex align-items-center">
                                <div className="icon-badge secondary me-3"><Calendar3 /></div>
                                <div><strong>{s.shiftName}</strong><br /><small className="text-muted">{s._id.slice(-6).toUpperCase()}</small></div>
                              </div>
                            </td>
                            <td className="fw-medium text-primary">{s.department?.DepartmentName}</td>
                            <td className="text-center">
                              <span className="time-pill px-3 py-1 rounded-pill small fw-bold">{s.startTime} - {s.endTime}</span>
                            </td>
                            <td className="text-center"><Badge bg="success" className="rounded-pill px-3">Active</Badge></td>
                            <td className="px-4 text-end"><InfoCircle className="text-muted" style={{ cursor: 'pointer' }} /></td>
                          </tr>
                        ))) : (
                        <tr><td colSpan="5" className="text-center py-5 text-muted">No templates found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Tab>

              <Tab eventKey="assignments" title={<span><People className="me-2" />Duty Roster</span>}>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 hub-table">
                    <thead className="bg-light">
                      <tr>
                        <th className="px-4 py-3 text-muted small fw-bold">STAFF MEMBER</th>
                        <th className="py-3 text-muted small fw-bold">SHIFT TYPE</th>
                        <th className="py-3 text-muted small fw-bold">DEPARTMENT</th>
                        <th className="py-3 text-muted small fw-bold text-center">DATE</th>
                        <th className="px-4 py-3 text-muted small fw-bold text-end">STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan="5" className="text-center py-5"><Spinner animation="border" variant="primary" /></td></tr>
                      ) : filteredAssignments.length > 0 ? (
                        filteredAssignments.map((a) => (
                          <tr key={a._id} className="border-bottom">
                            <td className="px-4 py-3">
                              <div className="d-flex align-items-center">
                                <div className="avatar-mini me-3">{a.staff?.name?.charAt(0)}</div>
                                <div><strong>{a.staff?.name}</strong><br /><small className="text-muted font-monospace">{a.staff?.email}</small></div>
                              </div>
                            </td>
                            <td>
                              <Badge bg="primary" className="rounded-pill px-3" style={{ backgroundColor: '#4f46e5' }}>{a.shift?.shiftName || "Legacy Shift"}</Badge>
                              <div className="small text-muted mt-1">{a.shift?.startTime} - {a.shift?.endTime}</div>
                            </td>
                            <td>{a.department?.DepartmentName}</td>
                            <td className="text-center fw-medium">
                              {new Date(a.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                            </td>
                            <td className="px-4 text-end">
                              <div className="d-flex align-items-center justify-content-end text-success small fw-bold">
                                <CheckCircleFill className="me-1" /> ASSIGNED
                              </div>
                            </td>
                          </tr>
                        ))) : (
                        <tr><td colSpan="5" className="text-center py-5 text-muted">No active staff assignments found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Tab>
            </Tabs>
          </Card.Body>
        </Card>
      </div>

      <style>{`
        .hd1 { font-weight: 800; color: #1e293b; font-size: 1.85rem; }
        .hub-tabs .nav-link { padding: 1.25rem; font-weight: 600; color: #64748b; border: none !important; border-bottom: 3px solid transparent !important; }
        .hub-tabs .nav-link.active { color: #4f46e5; border-bottom: 3px solid #4f46e5 !important; background: transparent !important; }
        .hub-table th { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 1px; padding: 1rem; border: none; }
        .icon-badge { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; }
        .icon-badge.secondary { background: #eef2ff; color: #4338ca; }
        .avatar-mini { width: 40px; height: 40px; background: #f1f5f9; color: #1e293b; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.9rem; }
        .time-pill { background: #f8fafc; border: 1px solid #e2e8f0; color: #64748b; }
      `}</style>
    </div>
  );
}

export default Viewshift;
