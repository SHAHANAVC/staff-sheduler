import mongoose, { Schema } from "mongoose";

const attendanceSchema = new Schema(
    {
        staff: {
            type: Schema.Types.ObjectId,
            ref: "staff",
            required: true
        },
        shiftAssignment: {
            type: Schema.Types.ObjectId,
            ref: "ShiftAssignment",
            required: true
        },
        date: {
            type: Date,
            required: true
        },
        inTime: {
            type: String, // format "HH:mm"
            required: true
        },
        outTime: {
            type: String // format "HH:mm"
        },
        status: {
            type: String,
            enum: ["Present", "Late", "Absent", "Early Leave"],
            default: "Present"
        },
        location: {
            lat: Number,
            lng: Number
        },
        department: {
            type: Schema.Types.ObjectId,
            ref: "Department",
            required: true
        }
    },
    { timestamps: true }
);

export default mongoose.model("Attendance", attendanceSchema);
