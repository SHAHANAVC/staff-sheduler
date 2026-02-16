import DepartmentData from "../Models/Department.js";
import QRCode from "qrcode";
import QR from "../Models/QR.js";
import Login from "../Models/Login.js";
import Complaint from "../Models/Complaint.js";
import ManagerData from "../Models/Manager.js";
import StaffData from "../Models/Staff.js";
import ShiftData from "../Models/Shift.js";
import ShiftAssignment from "../Models/ShiftAssignment.js";
import mongoose from "mongoose";

export const addDep = async (req, res) => {
  try {
    let { deptName } = req.body
    const dep = await DepartmentData({ DepartmentName: deptName })
    await dep.save()
    res.status(200).json({ message: "Department added" })
  }
  catch (error) {
    console.log(error)
    res.status(500).json({ message: "server error" })
  }
}

export const getDepartments = async (req, res) => {
  try {
    const departments = await DepartmentData.find();
    res.status(200).json(departments);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   QR GENERATOR
========================= */
export const qrgenerator = async (req, res) => {
  try {
    const { token } = req.query;
    const { adminid } = req.params;

    if (!mongoose.Types.ObjectId.isValid(adminid)) {
      return res.status(400).json({ message: "Invalid Admin ID" });
    }

    if (token) {
      await QR.findOneAndUpdate({}, { $set: { token } }, { upsert: true, new: true });
      const qrurl = await QRCode.toDataURL(token);
      return res.status(200).json({ message: "QR generated", data: { qrurl, token } });
    }

    const currentToken = await QR.findOne({});
    if (!currentToken) {
      return res.status(404).json({ message: "No QR token found" });
    }

    const qrurl = await QRCode.toDataURL(currentToken.token);
    res.status(200).json({ message: "QR fetched", data: { token: currentToken.token, qrurl } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   VIEW ALL COMPLAINTS
========================= */
export const viewAllComplaints = async (req, res) => {
  try {
    const { adminid } = req.params;
    if (!mongoose.Types.ObjectId.isValid(adminid)) {
      return res.status(400).json({ message: "Invalid Admin ID" });
    }
    const auth = await Login.findById(adminid);
    if (!auth) {
      return res.status(400).json({ message: "You don't have admin access" });
    }

    const complaints = await Complaint.find()
      .populate({ path: "staffId", select: "name" })
      .populate({ path: "depId", select: "DepartmentName" })
      .sort({ createdAt: -1 });

    if (!complaints || complaints.length === 0) {
      return res.status(200).json({ message: "No records found", complaints: [] });
    }

    res.status(200).json({ message: "Successfully fetched", complaints });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   ADMIN DASHBOARD STATS
========================= */
export const getAdminStats = async (req, res) => {
  try {
    const { adminid } = req.params;
    

    const [staffCount, managerCount, departmentCount, complaintCount, recentComplaints] = await Promise.all([
      StaffData.countDocuments(),
      ManagerData.countDocuments(),
      DepartmentData.countDocuments(),
      Complaint.countDocuments({ status: "Pending" }),
      Complaint.find().populate("staffId", "name").populate("depId", "DepartmentName").sort({ createdAt: -1 }).limit(5)
    ]);

    console.log("Stats Debug:", {
      adminid,
      staffCount,
      managerCount,
      departmentCount,
      complaintCount
    });

    res.status(200).json({
      staff: staffCount,
      managers: managerCount,
      departments: departmentCount,
      openComplaints: complaintCount,
      recentComplaints
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   GET ALL SHIFT TEMPLATES
========================= */
export const getAllShifts = async (req, res) => {
  try {
    const shifts = await ShiftData.find().populate("department", "DepartmentName");
    res.status(200).json({ shifts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   GET ALL SHIFT ASSIGNMENTS
========================= */
export const getAllAssignments = async (req, res) => {
  try {
    const assignments = await ShiftAssignment.find()
      .populate("staff", "name email")
      .populate("shift", "shiftName startTime endTime")
      .populate("department", "DepartmentName")
      .sort({ date: -1 });
    res.status(200).json({ assignments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};