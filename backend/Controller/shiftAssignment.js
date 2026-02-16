import ShiftAssignment from "../Models/ShiftAssignment.js";
import Shift from "../Models/Shift.js";

/* =========================
   HELPER: CHECK TIME OVERLAP
========================= */
const isTimeOverlapping = (shift1, shift2) => {
  const [s1StartH, s1StartM] = shift1.startTime.split(":").map(Number);
  const [s1EndH, s1EndM] = shift1.endTime.split(":").map(Number);
  const [s2StartH, s2StartM] = shift2.startTime.split(":").map(Number);
  const [s2EndH, s2EndM] = shift2.endTime.split(":").map(Number);

  const s1Start = s1StartH * 60 + s1StartM;
  const s1End = s1EndH * 60 + s1EndM;
  const s2Start = s2StartH * 60 + s2StartM;
  const s2End = s2EndH * 60 + s2EndM;

  return s1Start < s2End && s2Start < s1End;
};

/* =========================
   ASSIGN SHIFT (DATE RANGE)
========================= */
// export const assignShift = async (req, res) => {
//   try {
//     const { shiftId, staffIds, startDate, endDate, date, managerId } = req.body;

//     // Support both range (startDate/endDate) and single date
//     const actualStartDate = startDate || date;
//     const actualEndDate = endDate || date;

//     if (!shiftId || !staffIds?.length || !actualStartDate || !actualEndDate) {
//       return res.status(400).json({ message: "All fields are required" });
//     }

//     const targetShift = await Shift.findById(shiftId);
//     if (!targetShift) {
//       return res.status(404).json({ message: "Shift not found" });
//     }

//     const start = new Date(actualStartDate);
//     const end = new Date(actualEndDate);

//     // Normalize to midnight to avoid time-of-day comparison issues
//     start.setHours(0, 0, 0, 0);
//     end.setHours(0, 0, 0, 0);

//     if (end < start) {
//       return res.status(400).json({ message: "End date cannot be before start date" });
//     }

//     const newAssignments = [];
//     const errors = [];

//     for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
//       const currentDate = new Date(d);

//       for (const staffId of staffIds) {
//         // 1. Check for Duplicate (Same shift, same staff, same date)
//         const duplicate = await ShiftAssignment.findOne({
//           shift: shiftId,
//           staff: staffId,
//           date: currentDate
//         });

//         if (duplicate) {
//           errors.push(`Staff ${staffId} is already assigned to this shift on ${currentDate.toDateString()}`);
//           continue;
//         }

//         // 2. Check for Overlap (Any shift for this staff on this date with overlapping time)
//         const existingAssignments = await ShiftAssignment.find({
//           staff: staffId,
//           date: currentDate
//         }).populate("shift");

//         let overlap = false;
//         for (const assignment of existingAssignments) {
//           if (isTimeOverlapping(targetShift, assignment.shift)) {
//             errors.push(`Staff ${staffId} has an overlapping shift (${assignment.shift.shiftName}) on ${currentDate.toDateString()}`);
//             overlap = true;
//             break;
//           }
//         }

//         if (overlap) continue;

//         newAssignments.push({
//           shift: shiftId,
//           staff: staffId,
//           date: currentDate,
//           department: targetShift.department,
//           assignedBy: managerId
//         });
//       }
//     }

//     if (newAssignments.length === 0 && errors.length > 0) {
//       return res.status(400).json({ message: "No assignments were created", errors });
//     }

//     await ShiftAssignment.insertMany(newAssignments);

//     res.status(201).json({
//       message: errors.length > 0 ? "Shifts assigned with some omissions" : "Shifts assigned successfully",
//       totalAssignments: newAssignments.length,
//       errors: errors.length > 0 ? errors : undefined
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Shift assignment failed" });
//   }
// };
export const assignShift = async (req, res) => {
  try {
    const { shiftId, staffIds, startDate, endDate, date, managerId } = req.body;
console.log(req.body);

    // Support both range and single date
    const actualStartDate = startDate ;
    const actualEndDate = endDate ;

    if (!shiftId || !staffIds?.length || !actualStartDate || !actualEndDate) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const targetShift = await Shift.findById(shiftId);
    if (!targetShift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    // // ✅ SAFE DATE CREATION (NO UTC SHIFT)
    const [startYear, startMonth, startDay] = actualStartDate.split("-").map(Number);
    const [endYear, endMonth, endDay] = actualEndDate.split("-").map(Number);

    const start = new Date(startYear, startMonth - 1, startDay);
    const end = new Date(endYear, endMonth - 1, endDay);
// const start = actualStartDate;
// const end = actualEndDate;

    if (end < start) {
      return res.status(400).json({ message: "End date cannot be before start date" });
    }

    const newAssignments = [];
    const errors = [];

    // Loop through date range
    // for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {

      // ✅ Force clean local midnight
      const currentDate = new Date(
        d.getFullYear(),
        d.getMonth(),
        d.getDate()
      );

      for (const staffId of staffIds) {

        // 1️⃣ Duplicate check
        const duplicate = await ShiftAssignment.findOne({
          shift: shiftId,
          staff: staffId,
          date: currentDate
        });

        if (duplicate) {
          errors.push(
            `Staff ${staffId} is already assigned to this shift on ${currentDate.toDateString()}`
          );
          continue;
        }

        // 2️⃣ Overlap check
        const existingAssignments = await ShiftAssignment.find({
          staff: staffId,
          date: currentDate
        }).populate("shift");

        let overlap = false;

        for (const assignment of existingAssignments) {
          if (isTimeOverlapping(targetShift, assignment.shift)) {
            errors.push(
              `Staff ${staffId} has an overlapping shift (${assignment.shift.shiftName}) on ${currentDate.toDateString()}`
            );
            overlap = true;
            break;
          }
        }

        if (overlap) continue;

        // 3️⃣ Create assignment object
        newAssignments.push({
          shift: shiftId,
          staff: staffId,
          date: currentDate,
          department: targetShift.department,
          assignedBy: managerId
        });
      }
    }

    if (newAssignments.length === 0 && errors.length > 0) {
      return res.status(400).json({
        message: "No assignments were created",
        errors
      });
    }

    await ShiftAssignment.insertMany(newAssignments);

    res.status(201).json({
      message:
        errors.length > 0
          ? "Shifts assigned with some omissions"
          : "Shifts assigned successfully",
      totalAssignments: newAssignments.length,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Shift assignment failed" });
  }
};

export const getAssignedShiftsByDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;

    const assignments = await ShiftAssignment.find({ department: departmentId })
      .populate("staff", "name email")
      .populate("shift")
      .sort({ date: 1 });

    res.status(200).json({ assignments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch assigned shifts" });
  }
};


export const deleteAssignedShift = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await ShiftAssignment.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.status(200).json({
      success: true,
      message: "Assignment deleted successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete assignment" });
  }
};
