import mongoose from "mongoose";
import Event from "../models/event.js";
import { todayStart } from "../utils/date.js";

// Ortak 404 yardımcısı
function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

// GET /events (?search= & ?category= isteğe bağlı)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category) filter.category = category;

    if (search) {
      // Özel regex karakterlerini kaçır
      const guvenli = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" };
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/upcoming — bugün ve sonrası, en yakın önce
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({
      date: 1,
      time: 1,
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) return notFound(res);

    const event = await Event.findById(id);
    if (!event) return notFound(res);

    res.json(event);
  } catch (err) {
    if (err.name === "CastError") return notFound(res);
    next(err);
  }
}

// POST /events
export async function createEvent(req, res, next) {
  try {
    const { title, category, capacity, date, time, location, description, image } =
      req.body ?? {};

    if (!title || !category || !date) {
      return res.status(400).json({
        error: { message: "title, category and date are required" },
      });
    }

    const newEvent = await Event.create({
      title,
      category,
      date,
      capacity: capacity !== undefined ? Number(capacity) : 0,
      time: time ?? "",
      location: location ?? "",
      description: description ?? "",
      image: image ?? "",
      owner: req.user.id,
    });

    res.status(201).json(newEvent);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// Ortak sahiplik ve varlık doğrulama yardımcısı (404 -> 403 sırasıyla)
async function findOwnedEventOrFail(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    notFound(res);
    return null;
  }

  const event = await Event.findById(req.params.id);
  if (!event) {
    notFound(res);
    return null;
  }

  if (event.owner?.toString() !== req.user.id) {
    res.status(403).json({
      error: { message: "Forbidden: you do not own this event" },
    });
    return null;
  }

  return event;
}

// PATCH /events/:id — sadece gönderilen alanlar değişir
const KORUNAN_ALANLAR = ["_id", "createdAt", "updatedAt", "__v", "owner"];

export async function updateEvent(req, res, next) {
  try {
    const ownedEvent = await findOwnedEventOrFail(req, res);
    if (!ownedEvent) return;

    const body = req.body ?? {};

    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }

    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res.status(400).json({
        error: { message: `${korunan.join(", ")} cannot be changed` },
      });
    }

    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after", // güncellenmiş kaydı döndür
      runValidators: true,     // schema kuralları burada da çalışsın
    });

    if (!event) return notFound(res);

    res.json(event);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// DELETE /events/:id — 204 No Content
export async function deleteEvent(req, res, next) {
  try {
    const ownedEvent = await findOwnedEventOrFail(req, res);
    if (!ownedEvent) return;

    await ownedEvent.deleteOne();

    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
