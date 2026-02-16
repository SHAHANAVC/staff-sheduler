import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import ManageManeger from "./ManageManeger";
import Viewstaff from "./Viewstaff";
import Viewshift from "./Viewshift";
import Viewcomplaint from "./Viewcomplaint";
import { useNavigate } from "react-router-dom";
import Managedepartment from "./Managedepartment";
import QRGenerator from "./QRGenerator";
import api from "../../api";
import {
  Grid, People, Building, ChatLeftDots,
  ArrowRight, BoxArrowRight, QuestionCircle,
  Activity, PersonBadge, Calendar3, QrCode
} from "react-bootstrap-icons";
import { Spinner, Alert, Badge } from "react-bootstrap";

function Dashboard() {
  const [active, setActive] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [stats, setStats] = useState({ staff: 0, departments: 0, openComplaints: 0, managers: 0, recentComplaints: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const toggleCollapse = () => setCollapsed((s) => !s);
  const navigate = useNavigate();
  const adminId = localStorage.getItem("commonid");

  const fetchStats = async () => {
   
    setLoading(true);
    try {
      const res = await api.get(`/admin/stats/${adminId}`);

      console.log("Admin Dashboard Stats:", res.data);
      setStats(res.data);
      setError(null);
    } catch (err) {
      console.error("Stats error:", err);
      setError("Failed to load dashboard metrics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (active === "dashboard") {
      fetchStats();
    }
  }, [active, adminId]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className={`ds-root ${collapsed ? "collapsed" : ""}`}>
      <aside className="ds-sidebar">
        <div className="ds-brand">
          <div className="logo-box">
            <Activity size={20} className="text-white" />
          </div>
          <div className="brand-text">
            <span>Staff</span>
            <strong>Scheduler</strong>
          </div>
        </div>

        <nav className="ds-nav">
          <NavItem icon={<Grid />} label="Dashboard" active={active === "dashboard"} onClick={() => setActive("dashboard")} />
          <NavItem icon={<Building />} label="Departments" active={active === "department"} onClick={() => setActive("department")} />
          <NavItem icon={<PersonBadge />} label="Managers" active={active === "managers"} onClick={() => setActive("managers")} />
          <NavItem icon={<People />} label="Staffs" active={active === "staff"} onClick={() => setActive("staff")} />
          <NavItem icon={<Calendar3 />} label="Shifts" active={active === "shifts"} onClick={() => setActive("shifts")} />
          <NavItem icon={<ChatLeftDots />} label="Complaints" active={active === "complaints"} onClick={() => setActive("complaints")} badge={stats.openComplaints > 0 ? stats.openComplaints : null} />
          <NavItem icon={<QrCode />} label="QR Attendance" active={active === "qr"} onClick={() => setActive("qr")} />

          <div className="nav-divider"></div>

          <NavItem icon={<BoxArrowRight />} label="Log out" onClick={handleLogout} className="text-danger" />
        </nav>

        <div className="ds-footer">
          <div className="help-card">
            <QuestionCircle size={18} />
            <span>Help Center</span>
          </div>
        </div>
      </aside>

      <main className="ds-main">
        <header className="ds-topbar">
          <div className="ds-top-left">
            {/* <button className="collapse-btn" onClick={toggleCollapse} aria-label="Toggle menu">
              ☰
            </button> */}
            <h1 className="page-title">{active === "dashboard" ? "Admin Hub" : active.charAt(0).toUpperCase() + active.slice(1)}</h1>
          </div>

          <div className="ds-top-right">
            <div className="admin-profile">
              <div className="p-info text-end d-none d-md-block">
                <span className="p-name">Administrator</span>
                <span className="p-role">Super User</span>
              </div>
              <div className="p-avatar">A</div>
            </div>
          </div>
        </header>

        <section className="ds-content">
          {active === "dashboard" && (
            <div className="animate__animated animate__fadeIn">
              {error && <Alert variant="danger" className="rounded-4 border-0 shadow-sm">{error}</Alert>}

              <div className="ds-cards">
                <StatCard title="Total Staff" value={stats.staff} icon={<People />} color="primary" loading={loading} />
                <StatCard title="Departments" value={stats.departments} icon={<Building />} color="success" loading={loading} />
                <StatCard title="Open Issues" value={stats.openComplaints} icon={<ChatLeftDots />} color="warning" loading={loading} />
                <StatCard title="Managers" value={stats.managers} icon={<PersonBadge />} color="info" loading={loading} />
              </div>

              <div className="ds-panel-grid mt-4">
                <div className="ds-panel shadow-sm border-0 rounded-4">
                  <div className="panel-header">
                    <h2>Recent Complaints</h2>
                    <button className="btn-link" onClick={() => setActive("complaints")}>View All <ArrowRight /></button>
                  </div>
                  <div className="table-responsive">
                    <table className="ds-table">
                      <thead>
                        <tr>
                          <th>Staff</th>
                          <th>Dept</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentComplaints.map((c) => (
                          <tr key={c._id}>
                            <td className="fw-bold">{c.staffId?.name || "Unknown"}</td>
                            <td>{c.depId?.DepartmentName || "N/A"}</td>
                            <td>
                              <Badge bg={c.status === "Pending" ? "warning" : "success"} className="rounded-pill px-3">
                                {c.status}
                              </Badge>
                            </td>
                            <td>
                              <button className="btn-circle-action" onClick={() => setActive("complaints")}>
                                <ArrowRight size={12} />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {stats.recentComplaints.length === 0 && !loading && (
                          <tr>
                            <td colSpan="4" className="text-center py-4 text-muted">No recent complaints found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="ds-panel mini-activity shadow-sm border-0 rounded-4">
                  <div className="panel-header">
                    <h2>System Health</h2>
                  </div>
                  <div className="health-status py-4 text-center">
                    <div className="pulse-circle mb-3">
                      <Activity size={32} className="text-success" />
                    </div>
                    <h4 className="fw-bold text-dark">Services Online</h4>
                    <p className="text-muted small">All systems operational as of {new Date().toLocaleTimeString()}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {active === "managers" && <ManageManeger />}
          {active === "department" && <Managedepartment />}
          {active === "staff" && <Viewstaff />}
          {active === "shifts" && <Viewshift />}
          {active === "complaints" && <Viewcomplaint />}
          {active === "qr" && <QRGenerator />}
        </section>
      </main>

      <style>{`
        .ds-root { --ds-primary: #4f46e5; --ds-sidebar: #1e293b; }
        .logo-box { width: 32px; height: 32px; background: var(--ds-primary); border-radius: 8px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3); }
        .nav-divider { height: 1px; background: rgba(255,255,255,0.05); margin: 1.5rem 0; }
        .nav-item { position: relative; }
        .nav-item.active { background: rgba(255,255,255,0.05) !important; color: white !important; font-weight: 600; }
        .nav-item.active::before { content: ''; position: absolute; left: 0; top: 20%; bottom: 20%; width: 3px; background: var(--ds-primary); border-radius: 0 4px 4px 0; }
        .nav-badge { position: absolute; right: 15px; background: #ef4444; font-size: 0.65rem; padding: 2px 6px; border-radius: 10px; color: white; }
        .admin-profile { display: flex; align-items: center; gap: 12px; cursor: pointer; padding: 4px 8px; border-radius: 12px; transition: all 0.2s; }
        .p-name { display: block; font-weight: 700; color: #1e293b; font-size: 0.85rem; }
        .p-role { display: block; color: #64748b; font-size: 0.7rem; }
        .p-avatar { width: 38px; height: 38px; background: #e2e8f0; color: #1e293b; display: flex; align-items: center; justify-content: center; border-radius: 10px; font-weight: 800; }
        .ds-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; }
        .stat-card { background: white; padding: 1.5rem; border-radius: 1.25rem; border: none; box-shadow: 0 1px 3px rgba(0,0,0,0.1); position: relative; overflow: hidden; }
        .stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; }
        .stat-title { color: #64748b; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
        .stat-value { font-size: 1.75rem; font-weight: 800; color: #1e293b; line-height: 1.2; }
        .ds-panel-grid { display: grid; grid-template-columns: 1.8fr 1fr; gap: 1.5rem; }
        .panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 1rem; }
        .panel-header h2 { font-size: 1.1rem; font-weight: 700; color: #1e293b; margin: 0; }
        .btn-link { background: none; border: none; color: var(--ds-primary); font-size: 0.8rem; font-weight: 600; display: flex; align-items: center; gap: 5px; }
        .btn-circle-action { width: 28px; height: 28px; border-radius: 50%; border: none; background: #f8fafc; color: #64748b; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
        .btn-circle-action:hover { background: var(--ds-primary); color: white; }
        .pulse-circle { width: 64px; height: 64px; background: #f0fdf4; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto; animation: pulse-soft 2s infinite; }
        @keyframes pulse-soft { 0% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.4); } 70% { box-shadow: 0 0 0 15px rgba(74, 222, 128, 0); } 100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0); } }
        @media (max-width: 992px) { .ds-panel-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

function NavItem({ icon, label, active, onClick, className = "", badge = null }) {
  return (
    <button className={`nav-item ${active ? "active" : ""} ${className}`} onClick={onClick}>
      <span className="nav-icon">{icon}</span>
      <span className="nav-label">{label}</span>
      {badge && <span className="nav-badge">{badge}</span>}
    </button>
  );
}

function StatCard({ title, value, icon, color, loading }) {
  const colorMap = {
    primary: 'bg-soft-primary text-primary',
    success: 'bg-soft-success text-success',
    warning: 'bg-soft-warning text-warning',
    info: 'bg-soft-info text-info'
  };

  return (
    <div className="stat-card animate__animated animate__fadeInUp shadow-sm">
      <div className={`stat-icon ${colorMap[color] || 'bg-light text-secondary'}`}>
        {icon}
      </div>
      <div>
        <p className="stat-title mb-1">{title}</p>
        {loading ? <Spinner animation="border" size="sm" variant="secondary" /> : <h3 className="stat-value mb-0">{value}</h3>}
      </div>

      <style>{`
        .bg-soft-primary { background: #e0e7ff; color: #4338ca; }
        .bg-soft-success { background: #dcfce7; color: #15803d; }
        .bg-soft-warning { background: #fef9c3; color: #a16207; }
        .bg-soft-info { background: #e0f2fe; color: #0369a1; }
      `}</style>
    </div>
  );
}

export default Dashboard;