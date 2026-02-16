import mongoose, { Schema } from "mongoose";

const qrSchema = new Schema(
    {
        token: {
            type: String,
            required: true
        }
    },
    { timestamps: true }
);

export default mongoose.model("QR", qrSchema);
