import Attendance from "../Models/Attendance.js";
import ShiftAssignment from "../Models/ShiftAssignment.js";
import QR from "../Models/QR.js";
import StaffData from "../Models/Staff.js";

/* =========================
   MARK IN (STRICTLY FOR MOBILE)
========================= */
export const markIn = async (req, res) => {
    try {
        const { staffId, shiftAssignmentId, inTime, location, departmentId } = req.body;
        console.log(req.body, 'ppppppppppp');



        // Check if staff is assigned to this shift today
        const assignment = await ShiftAssignment.findById(shiftAssignmentId).populate("shift");
        if (!assignment) {
            return res.status(404).json({ message: "Shift assignment not found" });
        }

        // Check if already marked for today
        const existing = await Attendance.findOne({
            staff: staffId,
            shiftAssignment: shiftAssignmentId,
            date: new Date().setHours(0, 0, 0, 0)
        });

        if (existing) {
            return res.status(400).json({ message: "Attendance already marked for this shift today" });
        }

        const attendance = await Attendance.create({
            staff: staffId,
            shiftAssignment: shiftAssignmentId,
            date: new Date().setHours(0, 0, 0, 0),
            inTime,
            location,
            department: departmentId,
            status: "Present" // Could add logic to check if late based on shift start time
        });

        res.status(201).json({ message: "Checked in successfully", attendance });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
};

/* =========================
   MARK OUT
========================= */
export const markOut = async (req, res) => {
    try {
        const { attendanceId, outTime } = req.body;

        if (!attendanceId || !outTime) {
            return res.status(400).json({ message: "Required fields missing" });
        }

        const attendance = await Attendance.findById(attendanceId);
        if (!attendance) {
            return res.status(404).json({ message: "Attendance record not found" });
        }

        attendance.outTime = outTime;
        await attendance.save();

        res.status(200).json({ message: "Checked out successfully", attendance });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
};

/* =========================
   GET ATTENDANCE BY DEPARTMENT (FOR MANAGER)
========================= */
export const getDepartmentAttendance = async (req, res) => {
    try {
        const { departmentId } = req.params;
        const { date } = req.query;

        const filter = { department: departmentId };
        if (date) {
            filter.date = new Date(date).setHours(0, 0, 0, 0);
        }

        const records = await Attendance.find(filter)
            .populate("staff", "name email")
            .populate({
                path: "shiftAssignment",
                populate: { path: "shift", select: "shiftName startTime endTime" }
            })
            .sort({ createdAt: -1 });

        res.status(200).json({ attendance: records });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
};

/* =========================
   QR-BASED ATTENDANCE (FROM USER LOGIC)
========================= */
// export const markAttendanceQR = async (req, res) => {
//     try {
//         const { token, staffid, shiftid } = req.body;
//         console.log(req.body);

//         if (!token || !staffid || !shiftid) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Missing required fields"
//             });
//         }

//         const staff = await StaffData.findById(staffid).populate("department");
//         if (!staff) {
//             return res.status(404).json({ message: "Staff not found" });
//         }

//         const depid = staff.department?._id;

//         // Verify shift
//         const shiftAssignment = await ShiftAssignment.findOne({
//             _id: shiftid,
//             staff: staffid
//         }).populate("shift");

//         if (!shiftAssignment) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Shift not assigned to this staff"
//             });
//         }

//         // Verify date (only allow on shift date)
//         const today = new Date();
//         const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
//         // const assignmentDateStr = new Date(shiftAssignment.date).toISOString().split('T')[0];
// const assignmentDateStr = shiftAssignment.date;

//         console.log(`Date Check - Today: ${todayStr}, Assignment: ${assignmentDateStr}`);
//         console.log(`Full Assignment Date: ${shiftAssignment.date}`);

//         if (assignmentDateStr !== todayStr) {
//             console.log("Date mismatch: Attendance allowed only on shift date");
//             return res.status(403).json({
//                 success: false,
//                 message: `Attendance allowed only on shift date (${assignmentDateStr}). Today is ${todayStr}.`
//             });
//         }

//         const todayStart = new Date(today.setHours(0, 0, 0, 0));

//         // Verify token from QR collection
//         const auth = await QR.findOne({ token: token });
//         console.log('QR Token Auth Result:', auth);

//         if (!auth) {
//             return res.status(403).json({ message: "Token authentication failed" });
//         }

//         // Check if already marked (Check-in)
//         const existingAttendance = await Attendance.findOne({
//             staff: staffid,
//             shiftAssignment: shiftid,
//             date: todayStart
//         });
//         console.log(existingAttendance, 'existingAttendance');

//         const currentTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
//         const currentDate = new Date().toLocaleDateString('en-GB');

//         if (existingAttendance) {
//             // If already checked out
//             if (existingAttendance.outTime) {
//                 return res.status(409).json({
//                     success: false,
//                     message: "Attendance already completed (Check-out already marked)"
//                 });
//             }

//             // Perform Check-out
//             existingAttendance.outTime = currentTime;
//             await existingAttendance.save();

//             return res.status(200).json({
//                 success: true,
//                 message: "Checked out successfully",
//                 date: currentDate,
//                 time: currentTime,
//                 data: existingAttendance
//             });
//         }

//         // Create attendance record (Check-in)
//         const attendance = await Attendance.create({
//             staff: staffid,
//             shiftAssignment: shiftid,
//             department: depid,
//             date: todayStart,
//             inTime: currentTime,
//             status: "Present"
//         });

//         return res.status(201).json({
//             success: true,
//             message: "Checked in successfully",
//             date: currentDate,
//             time: currentTime,
//             data: attendance
//         });

//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ message: "Internal server error" });
//     }
// };


export const markAttendanceQR = async (req, res) => {
  try {
    const { token, staffid, shiftid } = req.body;

    console.log("📥 Incoming Request:", req.body);

    // 1️⃣ Basic validation
    if (!token || !staffid || !shiftid) {
      console.log("❌ Missing required fields");
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    // 2️⃣ Fetch staff
    const staff = await StaffData.findById(staffid).populate("department");
    if (!staff) {
      console.log("❌ Staff not found");
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    const depid = staff.department?._id;
    console.log("✅ Staff Found:", staff.name);

    // 3️⃣ Verify shift assignment
    const shiftAssignment = await ShiftAssignment.findOne({
      _id: shiftid,
      staff: staffid
    }).populate("shift");

    if (!shiftAssignment) {
      console.log("❌ Shift not assigned to this staff");
      return res.status(403).json({
        success: false,
        message: "Shift not assigned to this staff"
      });
    }

    console.log("✅ Shift Assignment Found:", shiftAssignment._id);

    // 4️⃣ Date Validation (LOCAL SAFE)
    const todayStr = new Date().toLocaleDateString("en-CA");

    const assignmentDateStr = new Date(shiftAssignment.date)
      .toLocaleDateString("en-CA");

    console.log("📅 Date Check:");
    console.log("   Today:", todayStr);
    console.log("   Assignment Date:", assignmentDateStr);

    if (assignmentDateStr !== todayStr) {
      console.log("❌ Date mismatch — Attendance blocked");
      return res.status(403).json({
        success: false,
        message: `Attendance allowed only on shift date (${assignmentDateStr}). Today is ${todayStr}.`
      });
    }

    console.log("✅ Date matched — Attendance allowed");

    // 5️⃣ Verify QR token
    const auth = await QR.findOne({ token: token });

    if (!auth) {
      console.log("❌ QR Token authentication failed");
      return res.status(403).json({
        success: false,
        message: "Token authentication failed"
      });
    }

    console.log("✅ QR Token verified");

    // 6️⃣ Prepare time values
    const now = new Date();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const currentTime = now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit"
    });

    const currentDate = now.toLocaleDateString("en-GB");

    // 7️⃣ Check existing attendance
    const existingAttendance = await Attendance.findOne({
      staff: staffid,
      shiftAssignment: shiftid,
      date: todayStart
    });

    console.log("🔎 Existing Attendance:", existingAttendance);

    // 8️⃣ If already checked in
    if (existingAttendance) {

      if (existingAttendance.outTime) {
        console.log("⚠ Already checked out");
        return res.status(409).json({
          success: false,
          message: "Attendance already completed (Check-out already marked)"
        });
      }

      // Perform Check-out
      existingAttendance.outTime = currentTime;
      await existingAttendance.save();

      console.log("✅ Check-out successful");

      return res.status(200).json({
        success: true,
        message: "Checked out successfully",
        date: currentDate,
        time: currentTime,
        data: existingAttendance
      });
    }

    // 9️⃣ First time → Check-in
    const attendance = await Attendance.create({
      staff: staffid,
      shiftAssignment: shiftid,
      department: depid,
      date: todayStart,
      inTime: currentTime,
      status: "Present"
    });

    console.log("✅ Check-in successful");

    return res.status(201).json({
      success: true,
      message: "Checked in successfully",
      date: currentDate,
      time: currentTime,
      data: attendance
    });

  } catch (error) {
    console.error("🔥 Internal Server Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};
