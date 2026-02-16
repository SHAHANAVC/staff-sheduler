import mongoose, { Schema } from "mongoose";

const ComplaintSchema = new Schema({
    staffId: {
        type: Schema.Types.ObjectId,
        ref: "staff",
        required: true
    },
    depId: {
        type: Schema.Types.ObjectId,
        ref: "Department",
        required: true
    },
    complaint: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Pending", "Resolved"],
        default: "Pending"
    }
}, { timestamps: true });

export default mongoose.model("Complaint", ComplaintSchema);