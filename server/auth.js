import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db, userById } from "./db.js";
import { HttpError } from "./errors.js";

const COOKIE = "cafen_session";
const FOURTEEN_DAYS = 60 * 60 * 24 * 14;

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function readCookie(req, name) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    country: row.country,
    membershipTier: row.membership_tier,
    role: row.role,
    companyName: row.company_name || "",
    companyAbout: row.company_about || ""
  };
}

export function userFromRequest(req) {
  const token = readCookie(req, COOKIE);
  if (!token) return null;
  const session = db.prepare(`
    SELECT user_id, expires_at FROM sessions WHERE token_hash = ?
  `).get(hashToken(token));
  if (!session) return null;
  if (session.expires_at <= new Date().toISOString()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
    return null;
  }
  return userById(session.user_id);
}

export function attachUser(req, _res, next) {
  req.user = userFromRequest(req);
  next();
}

export function requireUser(req, _res, next) {
  if (!req.user) return next(new HttpError(401, "Please log in."));
  next();
}

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== "admin") return next(new HttpError(403, "Admin access is required."));
  next();
}

export function requireStaff(req, _res, next) {
  if (!req.user || (req.user.role !== "admin" && req.user.role !== "mentor")) return next(new HttpError(403, "Admin access is required."));
  next();
}

export function setSession(res, userId) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + FOURTEEN_DAYS * 1000).toISOString();
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(hashToken(token), userId, expires);
  res.setHeader("Set-Cookie", `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${FOURTEEN_DAYS}`);
}

export function clearSession(req, res) {
  const token = readCookie(req, COOKIE);
  if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  res.setHeader("Set-Cookie", `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

export function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

export function checkPassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}
