import { Router } from "express";
import Registration from "../models/Registration.js";
import Event from "../models/Event.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.post("/:eventId", protect, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found." });
    const count = await Registration.countDocuments({ event: event._id });
    if (count >= event.capacity) return res.status(409).json({ message: "This event is full." });
    const registration = await Registration.create({ user: req.user._id, event: event._id });
    res.status(201).json({ message: "You are registered successfully!", registration });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "You are already registered for this event." });
    next(err);
  }
});

router.get("/mine", protect, async (req, res, next) => {
  try {
    const registrations = await Registration.find({ user: req.user._id }).populate("event").sort({ createdAt: -1 });
    res.json(registrations);
  } catch (err) { next(err); }
});

router.get("/event/:eventId", protect, adminOnly, async (req, res, next) => {
  try {
    const registrations = await Registration.find({ event: req.params.eventId }).populate("user", "name email").sort({ createdAt: -1 });
    res.json(registrations);
  } catch (err) { next(err); }
});

export default router;