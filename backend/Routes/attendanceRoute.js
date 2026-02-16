import express from "express";
import { markIn, markOut, getDepartmentAttendance, markAttendanceQR } from "../Controller/attendanceController.js";

const router = express.Router();

router.post("/mark-in", markIn);
router.post("/mark-out", markOut);
router.get("/department/:departmentId", getDepartmentAttendance);

// QR Attendance
router.post("/mark-qr", markAttendanceQR);

export default router;
