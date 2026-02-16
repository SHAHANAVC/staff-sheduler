import express from "express";
import {
  addstaff,
  getallstaffs,
  getStaffByManager,
  getStaffById,
  updateStaff,
  deleteStaff,
  leaveRequest,
  fetchleave,
  deleterequest,
  viewshiftss,
  getUpcomingShifts,
  complaintRegister
} from "../Controller/staffController.js";

const router = express.Router();

router.post("/addStaffs", addstaff);
router.get("/staff", getallstaffs);
router.get("/by-manager/:managerId", getStaffByManager);
router.get("/:id", getStaffById);
router.put("/:id", updateStaff);
router.get("/upcoming-shifts/:id", getUpcomingShifts);
router.delete("/:id", deleteStaff);

// Leave Routes
router.post("/leave-request/:staffid", leaveRequest);
router.get("/fetch-leave/:staffid", fetchleave);
router.delete("/delete-leave/:id", deleterequest);

// Shift Routes
router.get("/view-shifts/:id", viewshiftss);

// Complaint Routes
router.post("/complaint-register", complaintRegister);

export default router;
