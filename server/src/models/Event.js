import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, default: "Community" },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, default: "10:00 AM" },
  venue: { type: String, required: true },
  image: { type: String, default: "" },
  capacity: { type: Number, default: 100, min: 1 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

export default mongoose.model("Event", eventSchema);