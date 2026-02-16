import { addDep, getDepartments, qrgenerator, viewAllComplaints, getAdminStats, getAllShifts, getAllAssignments } from "../Controller/adminController.js"
import express from "express"

const route = express.Router()

route.post("/addDep", addDep)
route.get('/department', getDepartments)

// QR and Complaint Routes
route.get("/qr-generator/:adminid", qrgenerator);
route.get("/complaints/:adminid", viewAllComplaints);
route.get("/stats/:adminid", getAdminStats);
route.get("/all-shifts", getAllShifts);
route.get("/all-assignments", getAllAssignments);

export default route