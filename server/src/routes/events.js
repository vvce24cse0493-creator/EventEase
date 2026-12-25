import { Router } from "express";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    const counts = await Registration.aggregate([{ $group: { _id: "$event", count: { $sum: 1 } } }]);
    const countMap = new Map(counts.map((item) => [String(item._id), item.count]));
    res.json(events.map((event) => ({ ...event.toObject(), registeredCount: countMap.get(String(event._id)) || 0 })));
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });
    const registeredCount = await Registration.countDocuments({ event: event._id });
    res.json({ ...event.toObject(), registeredCount });
  } catch (err) { next(err); }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const { title, category, description, date, time, venue, image, capacity } = req.body;
    if (!title || !description || !date || !venue) return res.status(400).json({ message: "Title, description, date and venue are required." });
    const event = await Event.create({ title, category, description, date, time, venue, image, capacity, createdBy: req.user._id });
    res.status(201).json(event);
  } catch (err) { next(err); }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json(event);
  } catch (err) { next(err); }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });
    await Registration.deleteMany({ event: event._id });
    res.json({ message: "Event deleted." });
  } catch (err) { next(err); }
});

export default router;