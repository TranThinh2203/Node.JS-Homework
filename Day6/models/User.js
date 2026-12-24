import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const userSchema = new mongoose.Schema({
  _id: { type: String, default: uuidv4 },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true
  },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["member", "admin"], default: "member" }
}, { timestamps: true });

const User = mongoose.model("User", userSchema, "users");

export default User;