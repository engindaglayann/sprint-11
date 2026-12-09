import "dotenv/config";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import app from "./app.js";
import User from "./models/user-model.js";
import Event from "./models/event.js";

async function jsonFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return { status: res.status, data, text };
}

async function runTests() {
  console.log("=== SPRINT 10 OTOMATİK DOĞRULAMA BAŞLIYOR ===");
  const port = 3098;
  const baseUrl = `http://localhost:${port}`;

  const server = app.listen(port);
  let userAId;
  let userBId;
  let eventAId;
  let eventBId;

  try {
    // 1. Health & Sprint 9 GETs
    const health = await jsonFetch(`${baseUrl}/health`);
    assert.equal(health.status, 200);
    assert.equal(health.data.status, "ok");
    assert.equal(health.data.student, "2416501069");

    const list = await jsonFetch(`${baseUrl}/events`);
    assert.equal(list.status, 200);
    assert.ok(list.data.length >= 6);

    const upcoming = await jsonFetch(`${baseUrl}/events/upcoming`);
    assert.equal(upcoming.status, 200);

    // 2. Register: 201, 409, 400, no passwordHash
    const tag = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const emailA = `ayse.${tag}@ornek.com`;
    const emailB = `mehmet.${tag}@ornek.com`;

    const regA = await jsonFetch(`${baseUrl}/auth/register`, {
      method: "POST",
      body: JSON.stringify({ name: "Ayşe", email: emailA, password: "gizli123" }),
    });
    assert.equal(regA.status, 201);
    assert.equal(regA.data.passwordHash, undefined);
    assert.ok(!("passwordHash" in regA.data));
    userAId = regA.data._id;

    const regDup = await jsonFetch(`${baseUrl}/auth/register`, {
      method: "POST",
      body: JSON.stringify({ name: "Ayşe", email: emailA.toUpperCase(), password: "gizli123" }),
    });
    assert.equal(regDup.status, 409);

    const regMissing = await jsonFetch(`${baseUrl}/auth/register`, {
      method: "POST",
      body: JSON.stringify({ name: "Ayşe" }),
    });
    assert.equal(regMissing.status, 400);

    const regShort = await jsonFetch(`${baseUrl}/auth/register`, {
      method: "POST",
      body: JSON.stringify({ name: "Ayşe", email: `short.${tag}@ornek.com`, password: "123" }),
    });
    assert.equal(regShort.status, 400);

    const regB = await jsonFetch(`${baseUrl}/auth/register`, {
      method: "POST",
      body: JSON.stringify({ name: "Mehmet", email: emailB, password: "sifre456" }),
    });
    assert.equal(regB.status, 201);
    userBId = regB.data._id;

    // 3. DB passwordHash check (must be bcrypt hash, not plaintext)
    const dbUserA = await User.findById(userAId);
    assert.ok(dbUserA);
    assert.notEqual(dbUserA.passwordHash, "gizli123");
    assert.match(dbUserA.passwordHash, /^\$2[aby]\$\d{2}\$/);

    // 4. Login: token + user, no passwordHash, identical 401 message
    const loginA = await jsonFetch(`${baseUrl}/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email: emailA, password: "gizli123" }),
    });
    assert.equal(loginA.status, 200);
    assert.ok(loginA.data.token);
    assert.equal(loginA.data.user._id, userAId);
    assert.equal(loginA.data.user.passwordHash, undefined);
    const tokenA = loginA.data.token;

    const loginB = await jsonFetch(`${baseUrl}/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email: emailB, password: "sifre456" }),
    });
    assert.equal(loginB.status, 200);
    const tokenB = loginB.data.token;

    const loginWrongPass = await jsonFetch(`${baseUrl}/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email: emailA, password: "yanlis" }),
    });
    assert.equal(loginWrongPass.status, 401);

    const loginUnknownEmail = await jsonFetch(`${baseUrl}/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email: `yok.${tag}@ornek.com`, password: "gizli123" }),
    });
    assert.equal(loginUnknownEmail.status, 401);
    assert.equal(loginWrongPass.data.error.message, loginUnknownEmail.data.error.message);

    // 5. /auth/me: valid, missing, no Bearer, tampered, wrong secret, expired
    const meOk = await jsonFetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(meOk.status, 200);
    assert.equal(meOk.data._id, userAId);
    assert.equal(meOk.data.passwordHash, undefined);

    assert.equal((await jsonFetch(`${baseUrl}/auth/me`)).status, 401);
    assert.equal(
      (await jsonFetch(`${baseUrl}/auth/me`, { headers: { Authorization: tokenA } })).status,
      401
    );
    assert.equal(
      (await jsonFetch(`${baseUrl}/auth/me`, { headers: { Authorization: `Bearer ${tokenA}x` } }))
        .status,
      401
    );

    const wrongSecretToken = jwt.sign({ sub: userAId }, "wrong-secret-key");
    assert.equal(
      (
        await jsonFetch(`${baseUrl}/auth/me`, {
          headers: { Authorization: `Bearer ${wrongSecretToken}` },
        })
      ).status,
      401
    );

    const expiredToken = jwt.sign(
      { sub: userAId, exp: Math.floor(Date.now() / 1000) - 10 },
      process.env.JWT_SECRET
    );
    assert.equal(
      (
        await jsonFetch(`${baseUrl}/auth/me`, {
          headers: { Authorization: `Bearer ${expiredToken}` },
        })
      ).status,
      401
    );

    // 6. Event POST protection & owner from token (ignoring body.owner)
    const postNoToken = await jsonFetch(`${baseUrl}/events`, {
      method: "POST",
      body: JSON.stringify({ title: "Yetkisiz", category: "Atölye", date: "20-12-2026" }),
    });
    assert.equal(postNoToken.status, 401);

    const postSpoofOwner = await jsonFetch(`${baseUrl}/events`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenB}` },
      body: JSON.stringify({
        title: "Sahte Owner Testi",
        category: "Seminer",
        date: "20-12-2026",
        owner: userAId,
      }),
    });
    assert.equal(postSpoofOwner.status, 201);
    assert.equal(postSpoofOwner.data.owner, userBId);
    eventBId = postSpoofOwner.data._id;

    const postA = await jsonFetch(`${baseUrl}/events`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({
        title: "A Etkinliği",
        category: "Atölye",
        date: "22-12-2026",
        capacity: 25,
      }),
    });
    assert.equal(postA.status, 201);
    assert.equal(postA.data.owner, userAId);
    eventAId = postA.data._id;

    // 7. Ownership: B -> 403, A -> 200 / 204
    const patchByB = await jsonFetch(`${baseUrl}/events/${eventAId}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tokenB}` },
      body: JSON.stringify({ capacity: 99 }),
    });
    assert.equal(patchByB.status, 403);

    const delByB = await jsonFetch(`${baseUrl}/events/${eventAId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(delByB.status, 403);

    const patchOwnerByA = await jsonFetch(`${baseUrl}/events/${eventAId}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ owner: userBId }),
    });
    assert.equal(patchOwnerByA.status, 400);

    const patchByA = await jsonFetch(`${baseUrl}/events/${eventAId}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ capacity: 60 }),
    });
    assert.equal(patchByA.status, 200);
    assert.equal(patchByA.data.capacity, 60);

    const delByA = await jsonFetch(`${baseUrl}/events/${eventAId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(delByA.status, 204);
    assert.equal(delByA.text, "");

    console.log(">>> TÜM SPRINT 10 TESTLERİ BAŞARIYLA GEÇTİ! <<<");
  } finally {
    if (eventAId) await Event.findByIdAndDelete(eventAId).catch(() => {});
    if (eventBId) await Event.findByIdAndDelete(eventBId).catch(() => {});
    if (userAId) await User.findByIdAndDelete(userAId).catch(() => {});
    if (userBId) await User.findByIdAndDelete(userBId).catch(() => {});
    server.close();
    await mongoose.connection.close();
  }
}

runTests().catch((err) => {
  console.error("Test hatası:", err);
  process.exit(1);
});
