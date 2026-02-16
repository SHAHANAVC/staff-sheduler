import React, { useEffect, useState } from "react";
import "./Managerdashboard.css";

import Managestaff from "./Managestaff";
import Manageshift from "./Manageshift";
import api from "../../api";
import { useNavigate } from "react-router-dom";
import Attendance from "../Admin/Attendance";
import LeaveApproval from "./LeaveApproval";

function Dashboard() {
  const [active, setActive] = useState("dashboard");
  const [managerName, setManagerName] = useState("");
  const [stats, setStats] = useState({ staff: 0, shifts: 0, assignments: 0 });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate()
  const handleLogout = () => {
    localStorage.clear();
    navigate('/')

  }

  useEffect(() => {
    const fetchManager = async () => {
      try {
        const loginId = localStorage.getItem("loginId");
        if (!loginId) {
          alert("Login required");
          return;
        }

        const res = await api.get(`/Manager/bylogin/${loginId}`);

        // ✅ store only IDs
        localStorage.setItem("managerId", res.data._id);
        localStorage.setItem("departmentId", res.data.department);

        // ✅ keep name only in state
        setManagerName(res.data.name);
      } catch (error) {
        console.log(error);
        alert("Failed to load manager data");
      }
    };

    fetchManager();
  }, []);

  const fetchStats = async () => {
    try {
      const managerId = localStorage.getItem("managerId");
      const departmentId = localStorage.getItem("departmentId");
      if (!managerId || !departmentId) return;

      setLoading(true);
      const [staffRes, shiftRes, assignRes] = await Promise.all([
        api.get(`/staffs/by-manager/${managerId}`),
        api.get(`/shift/by-department/${departmentId}`),
        api.get(`/shift/assign/${departmentId}`)
      ]);

      setStats({
        staff: staffRes.data.staffs?.length || 0,
        shifts: shiftRes.data.shifts?.length || 0,
        assignments: assignRes.data.assignments?.filter(a => {
          const today = new Date().toDateString();
          return new Date(a.date).toDateString() === today;
        }).length || 0
      });
    } catch (error) {
      console.error("Stats Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (active === "dashboard") {
      fetchStats();
    }
  }, [active]);

  return (
    <div className="simple-container">
      {/* LEFT SIDEBAR */}
      <aside className="simple-sidebar">
        <h2 className="simple-logo">Manager</h2>

        <nav className="simple-menu">
          <button
            className={active === "dashboard" ? "active" : ""}
            onClick={() => setActive("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={active === "staff" ? "active" : ""}
            onClick={() => setActive("staff")}
          >
            Staffs
          </button>

          <button
            className={active === "shifts" ? "active" : ""}
            onClick={() => setActive("shifts")}
          >
            Shift Management
          </button>
          <button
            className={active === "attendance" ? "active" : ""}
            onClick={() => setActive("attendance")}
          >
            Attendance
          </button>
          <button
            className={active === "leaves" ? "active" : ""}
            onClick={() => setActive("leaves")}
          >
            Leave Approval
          </button>

          <button
          // className={active === "add-shifts" ? "active" : ""}
          // onClick={() => setActive("add-shifts")}
          >
            Complaint
          </button>
          <button
            onClick={handleLogout}>
            Log out
          </button>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="simple-main">
        <header className="simple-header">
          <div>
            <h1>
              {active === "dashboard"
                ? "Dashboard"
                : active.charAt(0).toUpperCase() + active.slice(1)}
            </h1>

            {/* ✅ Manager name displayed from state */}
            <p className="manager-name">
              Welcome, <strong>{managerName}</strong>
            </p>
          </div>
        </header>

        <div className="simple-content">
          {active === "dashboard" && (
            <>
              <div className="simple-cards">
                <div className="simple-card">
                  <p>Total Staff</p>
                  <h3>{stats.staff}</h3>
                </div>
                <div className="simple-card">
                  <p>Shift Templates</p>
                  <h3>{stats.shifts}</h3>
                </div>
                <div className="simple-card">
                  <p>Today's Assignments</p>
                  <h3>{stats.assignments}</h3>
                </div>
              </div>

              <div className="simple-panel">
                <h2>Recent Activity</h2>
                <ul>
                  <li>Staff added</li>
                  <li>Shift updated</li>
                </ul>
              </div>
            </>
          )}

          {active === "staff" && <Managestaff />}
          {active === "shifts" && <Manageshift />}
          {active === "attendance" && <Attendance />}
          {active === "leaves" && <LeaveApproval />}

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
