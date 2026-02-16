import mongoose, { Schema } from "mongoose";

const leaveSchema = new Schema(
    {
        staffId: {
            type: Schema.Types.ObjectId,
            ref: "staff",
            required: true
        },
        depid: {
            type: Schema.Types.ObjectId,
            ref: "Department",
            required: true
        },
        startDate: {
            type: Date,
            required: true
        },
        endDate: {
            type: Date,
            required: true
        },
        leaveType: {
            type: String,
            required: true
        },
        reason: {
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

export default mongoose.model("Leave", leaveSchema);
