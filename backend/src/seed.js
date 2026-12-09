import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import "dotenv/config";
import Event from "./models/event.js";
import User from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

const dbURI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/kampus";

async function seedDatabase() {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(dbURI);
    }
    console.log("MongoDB bağlandı");

    await Event.deleteMany({});
    await User.deleteMany({});
    console.log("Eski etkinlikler ve kullanıcılar temizlendi.");

    const passwordHash = await bcrypt.hash(
      crypto.randomBytes(16).toString("hex"),
      10
    );
    const seedUser = await User.create({
      name: "Kampüs Admin",
      email: "seed@kampus.edu.tr",
      passwordHash,
    });

    const eventsWithOwner = seedEvents.map((ev) => ({
      ...ev,
      owner: seedUser._id,
    }));

    const inserted = await Event.insertMany(eventsWithOwner);
    console.log(`1 seed kullanıcısı ve ${inserted.length} etkinlik eklendi`);

    await mongoose.connection.close();
    console.log("Bağlantı kapatıldı.");
    process.exit(0);
  } catch (err) {
    console.error("Seed işlemi sırasında hata:", err);
    process.exit(1);
  }
}

seedDatabase();
