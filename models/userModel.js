import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {  // ← Make sure this field exists
      type: String,
      required: [true, "Name is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    role: {
      type: String,
      enum: ["need-help", "can-help", "both"],
      default: "both",
    },
    trustScore: {
      type: Number,
      default: 100,
    },
    helpedCount: {
      type: Number,
      default: 0,
    }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);