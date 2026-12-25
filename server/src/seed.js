import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";
import Event from "./models/Event.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/eventease");

let admin = await User.findOne({ email: "admin@eventease.com" });
if (!admin) admin = await User.create({
  name: "EventEase Admin",
  email: "admin@eventease.com",
  password: await bcrypt.hash("Admin123!", 10),
  role: "admin"
});

if (await Event.countDocuments() === 0) {
  const future = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return d; };
  await Event.insertMany([
    { title: "TechNova 2027", category: "Technology", description: "A day of ideas, coding challenges, emerging technology talks and hands-on innovation.", date: future(12), time: "9:30 AM", venue: "Main Auditorium", capacity: 250, image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900" },
    { title: "Creative Minds Workshop", category: "Workshop", description: "Explore design thinking, creativity and practical ways to turn ideas into projects.", date: future(20), time: "10:00 AM", venue: "Innovation Lab", capacity: 80, image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900" },
    { title: "Campus Music Evening", category: "Music", description: "An evening of live performances, student bands and great campus energy.", date: future(28), time: "5:00 PM", venue: "Open Air Theatre", capacity: 180, image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900" }
  ]);
  console.log("Sample events added.");
} else console.log("Events already exist; skipped sample events.");
console.log("Admin: admin@eventease.com / Admin123!");
await mongoose.disconnect();