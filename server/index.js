import express from "express";
import { COUNTRIES } from "./catalog.js";
import {
  attachUser,
  checkPassword,
  clearSession,
  hashPassword,
  publicUser,
  requireAdmin,
  requireStaff,
  requireUser,
  setSession
} from "./auth.js";
import {
  certificateForOwner,
  certificatePdf,
  issueCertificate,
  listCertificates,
  restoreCertificate,
  revokeCertificate,
  searchCertificates,
  verifyCertificate
} from "./certificates.js";
import {
  activeCertificate,
  canAccessPath,
  canCertifyPath,
  canReadGuides,
  db,
  REGISTER_CLOSES_AT,
  registrationOpen,
  gradeQuiz,
  isCountry,
  pathProgress,
  publicQuiz,
  transaction,
  userById
} from "./db.js";
import { HttpError } from "./errors.js";
import { sendContactMail } from "./mail.js";
import { cleanLessonBody, mediaRefsIn } from "./html.js";
import { filenamesIn, mediaPath, mediaType, readStoredMedia, releaseFiles, saveUpload } from "./media.js";
import { confirmCheckout, createCheckout, listPayments } from "./payments.js";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(attachUser);

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function text(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

function mapPath(row, user) {
  const progress = user ? pathProgress(user.id, row.id) : { completed: 0, total: 0 };
  const total = db.prepare("SELECT COUNT(*) AS total FROM lessons WHERE path_id = ?").get(row.id).total;
  const certificate = user ? activeCertificate(user.id, { pathId: row.id, certType: "path" }) : null;
  const nextRow = user
    ? db.prepare(`
        SELECT title, title_zh AS titleZh
        FROM lessons
        WHERE path_id = ?
          AND NOT EXISTS (
            SELECT 1 FROM lesson_progress
            WHERE lesson_progress.lesson_id = lessons.id AND lesson_progress.user_id = ?
          )
        ORDER BY position
        LIMIT 1
      `).get(row.id, user.id)
    : null;
  return {
    id: row.id,
    number: row.number,
    category: row.category,
    level: row.level,
    title: row.title,
    titleZh: row.title_zh,
    description: row.description,
    descriptionZh: row.description_zh,
    color: row.color,
    icon: row.icon,
    duration: row.duration,
    lessonCount: total,
    completedCount: user ? progress.completed : 0,
    access: canAccessPath(user, row.id),
    canCertify: canCertifyPath(user, row.id),
    certificate: certificate
      ? { number: certificate.certificate_number, issuedAt: certificate.issued_at, status: "valid" }
      : null,
    nextLesson: nextRow ? { title: nextRow.title, titleZh: nextRow.titleZh } : null,
    reading: readingPlace(user, row.id),
    lessonText: db.prepare("SELECT title, title_zh FROM lessons WHERE path_id = ?").all(row.id).map((lesson) => `${lesson.title} ${lesson.title_zh}`).join(" ")
  };
}

function readingPlace(user, pathId) {
  if (!user) return null;
  const row = db.prepare(`
    SELECT lessons.id, lessons.title, lessons.title_zh AS titleZh, lesson_reads.updated_at AS at
    FROM lesson_reads
    JOIN lessons ON lessons.id = lesson_reads.lesson_id
    WHERE lesson_reads.user_id = ? AND lessons.path_id = ?
      AND (COALESCE(lesson_reads.block_en, 0) > 0 OR COALESCE(lesson_reads.block_zh, 0) > 0)
      AND NOT EXISTS (
        SELECT 1 FROM lesson_progress
        WHERE lesson_progress.lesson_id = lessons.id AND lesson_progress.user_id = ?
      )
    ORDER BY lesson_reads.updated_at DESC
    LIMIT 1
  `).get(user.id, pathId, user.id);
  return row ? { id: row.id, title: row.title, titleZh: row.titleZh, at: row.at } : null;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/auth/register", wrap((req, res) => {
  if (!registrationOpen()) throw new HttpError(403, "Registration has closed. Contact CAFEN to open an account.");
  const fullName = text(req.body?.fullName, 80);
  const email = text(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password || "");
  const country = text(req.body?.country, 40);
  if (fullName.length < 2) throw new HttpError(400, "Enter your full name as it should appear on a certificate.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (password.length < 8) throw new HttpError(400, "Use a password of at least 8 characters.");
  if (!isCountry(country)) throw new HttpError(400, "Choose a country.");
  if (req.body?.acceptedTerms !== true) throw new HttpError(400, "Tick the terms and conditions to create an account.");
  if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) throw new HttpError(409, "This email already has an account. Log in.");
  const info = db.prepare(`
    INSERT INTO users (email, password_hash, full_name, country, membership_tier, role, created_at)
    VALUES (?, ?, ?, ?, 'premium', 'member', ?)
  `).run(email, hashPassword(password), fullName, country, new Date().toISOString());
  const user = userById(Number(info.lastInsertRowid));
  setSession(res, user.id);
  res.status(201).json({ user: publicUser(user) });
}));

app.post("/api/auth/login", wrap((req, res) => {
  const email = text(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password || "");
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !checkPassword(password, user.password_hash)) {
    throw new HttpError(401, "Email or password is incorrect.");
  }
  setSession(res, user.id);
  res.json({ user: publicUser(user) });
}));

app.post("/api/auth/logout", (req, res) => {
  clearSession(req, res);
  res.json({ ok: true });
});

app.get("/api/auth/me", (req, res) => {
  res.json({ user: publicUser(req.user), countries: COUNTRIES, registration: { open: registrationOpen(), closesAt: REGISTER_CLOSES_AT } });
});

app.patch("/api/account", requireUser, wrap((req, res) => {
  const fullName = text(req.body?.fullName, 80);
  const email = text(req.body?.email, 120).toLowerCase();
  const country = text(req.body?.country, 40);
  const currentPassword = String(req.body?.currentPassword || "");
  const newPassword = String(req.body?.newPassword || "");
  const companyName = text(req.body?.companyName, 120);
  const companyAbout = text(req.body?.companyAbout, 400);
  if (fullName.length < 2) throw new HttpError(400, "Enter your full name as it should appear on a certificate.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (!isCountry(country)) throw new HttpError(400, "Choose a country.");
  const taken = db.prepare("SELECT id FROM users WHERE email = ? AND id != ?").get(email, req.user.id);
  if (taken) throw new HttpError(409, "An account with that email already exists.");
  if (newPassword) {
    if (newPassword.length < 8) throw new HttpError(400, "Use a password of at least 8 characters.");
    if (!checkPassword(currentPassword, req.user.password_hash)) throw new HttpError(400, "Current password is incorrect.");
    db.prepare("UPDATE users SET full_name = ?, email = ?, country = ?, company_name = ?, company_about = ?, password_hash = ? WHERE id = ?")
      .run(fullName, email, country, companyName, companyAbout, hashPassword(newPassword), req.user.id);
  } else {
    db.prepare("UPDATE users SET full_name = ?, email = ?, country = ?, company_name = ?, company_about = ? WHERE id = ?")
      .run(fullName, email, country, companyName, companyAbout, req.user.id);
  }
  res.json({ user: publicUser(userById(req.user.id)) });
}));

app.get("/api/paths", (req, res) => {
  const rows = db.prepare("SELECT * FROM learning_paths WHERE status IS NULL OR status = 'published' ORDER BY sort_order").all();
  res.json({ paths: rows.map((row) => mapPath(row, req.user)) });
});

function canManagePath(user, row) {
  if (!user || !row) return false;
  if (user.role === "admin") return true;
  return user.role === "mentor" && String(row.created_by) === String(user.id);
}

function questionCount(lesson) {
  if (lesson.kind !== "assessment" || !lesson.quiz_json) return null;
  try { return JSON.parse(lesson.quiz_json).length; } catch { return null; }
}

app.get("/api/paths/:id", wrap((req, res) => {
  const row = db.prepare("SELECT * FROM learning_paths WHERE id = ?").get(req.params.id);
  if (!row || (row.status === "draft" && !canManagePath(req.user, row))) throw new HttpError(404, "Learning path not found.");
  const access = canAccessPath(req.user, row.id);
  const lessons = db.prepare("SELECT * FROM lessons WHERE path_id = ? ORDER BY position").all(row.id).map((lesson) => {
    const progress = req.user
      ? db.prepare("SELECT quiz_score, missed_json FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").get(req.user.id, lesson.id)
      : null;
    let missed = null;
    if (progress?.missed_json) {
      try { missed = JSON.parse(progress.missed_json); } catch { missed = []; }
    }
    const read = req.user && !progress
      ? db.prepare("SELECT block_en, block_zh FROM lesson_reads WHERE user_id = ? AND lesson_id = ?").get(req.user.id, lesson.id)
      : null;
    return {
      id: lesson.id,
      index: lesson.position,
      title: lesson.title,
      titleZh: lesson.title_zh,
      summary: lesson.summary,
      summaryZh: lesson.summary_zh,
      body: access ? lesson.body : null,
      bodyZh: access ? lesson.body_zh : null,
      media: access ? readStoredMedia(lesson.media_json) : [],
      kind: lesson.kind,
      completed: Boolean(progress),
      score: progress?.quiz_score ?? null,
      questionCount: questionCount(lesson),
      readMark: read ? { en: Number(read.block_en) > 0 ? Number(read.block_en) : null, zh: Number(read.block_zh) > 0 ? Number(read.block_zh) : null } : null,
      quiz: access && lesson.kind === "assessment" && !progress ? publicQuiz(lesson.quiz_json) : null,
      review: access && lesson.kind === "assessment" && progress ? {
        missed: Array.isArray(missed) ? missed : null,
        questions: (() => { try { return JSON.parse(lesson.quiz_json || "[]").map(({ id, prompt, promptZh, choices, choicesZh, answer }) => ({ id, prompt, promptZh, choices, choicesZh, answer })); } catch { return []; } })()
      } : null
    };
  });
  const note = req.user
    ? db.prepare("SELECT body FROM path_notes WHERE user_id = ? AND path_id = ?").get(req.user.id, row.id)
    : null;
  res.json({ path: { ...mapPath(row, req.user), lessons, note: note?.body || "" } });
}));

app.post("/api/paths/:pathId/lessons/:lessonId/complete", requireUser, wrap((req, res) => {
  const lesson = db.prepare("SELECT * FROM lessons WHERE id = ? AND path_id = ?").get(req.params.lessonId, req.params.pathId);
  if (!lesson) throw new HttpError(404, "Lesson not found.");
  if (!canAccessPath(req.user, lesson.path_id)) throw new HttpError(403, "This path is not included in your membership yet.");
  const pathRow = db.prepare("SELECT status FROM learning_paths WHERE id = ?").get(lesson.path_id);
  if (pathRow?.status === "draft") throw new HttpError(403, "This course is not published yet.");

  if (lesson.kind === "assessment") {
    const result = gradeQuiz(lesson.quiz_json, req.body?.answers || {});
    if (!result.passed) {
      return res.json({ completed: false, passed: false, score: result.score, correct: result.correct, total: result.total, missed: result.missed });
    }
    db.prepare(`
      INSERT INTO lesson_progress (user_id, lesson_id, quiz_score, completed_at, missed_json)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET
        quiz_score = excluded.quiz_score,
        completed_at = excluded.completed_at,
        missed_json = excluded.missed_json
    `).run(req.user.id, lesson.id, result.score, new Date().toISOString(), JSON.stringify(result.missed));
    db.prepare("DELETE FROM lesson_reads WHERE user_id = ? AND lesson_id = ?").run(req.user.id, lesson.id);
    return res.json({ completed: true, passed: true, score: result.score, correct: result.correct, total: result.total });
  }

  db.prepare(`
    INSERT INTO lesson_progress (user_id, lesson_id, quiz_score, completed_at)
    VALUES (?, ?, NULL, ?)
    ON CONFLICT(user_id, lesson_id) DO NOTHING
  `).run(req.user.id, lesson.id, new Date().toISOString());
  db.prepare("DELETE FROM lesson_reads WHERE user_id = ? AND lesson_id = ?").run(req.user.id, lesson.id);
  res.json({ completed: true, passed: true });
}));

app.put("/api/paths/:id/note", requireUser, wrap((req, res) => {
  const row = db.prepare("SELECT id, status, created_by FROM learning_paths WHERE id = ?").get(req.params.id);
  if (!row || (row.status === "draft" && !canManagePath(req.user, row))) throw new HttpError(404, "Learning path not found.");
  if (!canAccessPath(req.user, row.id)) throw new HttpError(403, "This path is not included in your membership yet.");
  const body = text(req.body?.body, 8000);
  db.prepare(`
    INSERT INTO path_notes (user_id, path_id, body, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id, path_id) DO UPDATE SET body = excluded.body, updated_at = excluded.updated_at
  `).run(req.user.id, row.id, body, new Date().toISOString());
  res.json({ note: body });
}));

app.put("/api/paths/:pathId/lessons/:lessonId/mark", requireUser, wrap((req, res) => {
  const lesson = db.prepare("SELECT id, kind, path_id FROM lessons WHERE id = ? AND path_id = ?").get(req.params.lessonId, req.params.pathId);
  if (!lesson) throw new HttpError(404, "Lesson not found.");
  if (!canAccessPath(req.user, lesson.path_id)) throw new HttpError(403, "This path is not included in your membership yet.");
  if (lesson.kind === "assessment") return res.json({ ok: true, block: null });
  const done = db.prepare("SELECT 1 AS ok FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").get(req.user.id, lesson.id);
  if (done) {
    db.prepare("DELETE FROM lesson_reads WHERE user_id = ? AND lesson_id = ?").run(req.user.id, lesson.id);
    return res.json({ ok: true, block: null });
  }
  const block = Math.max(0, Math.floor(Number(req.body?.block) || 0));
  const lang = req.body?.lang === "zh" ? "zh" : "en";
  if (block < 1) return res.json({ ok: true, block: null });
  const now = new Date().toISOString();
  if (lang === "zh") {
    db.prepare(`
      INSERT INTO lesson_reads (user_id, lesson_id, block_index, block_zh, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET
        block_zh = MAX(COALESCE(lesson_reads.block_zh, 0), excluded.block_zh),
        updated_at = excluded.updated_at
    `).run(req.user.id, lesson.id, block, block, now);
  } else {
    db.prepare(`
      INSERT INTO lesson_reads (user_id, lesson_id, block_index, block_en, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET
        block_en = MAX(COALESCE(lesson_reads.block_en, 0), excluded.block_en),
        updated_at = excluded.updated_at
    `).run(req.user.id, lesson.id, block, block, now);
  }
  const saved = db.prepare("SELECT block_en, block_zh FROM lesson_reads WHERE user_id = ? AND lesson_id = ?").get(req.user.id, lesson.id);
  res.json({ ok: true, block: lang === "zh" ? saved?.block_zh : saved?.block_en });
}));

app.get("/api/guidance", (req, res) => {
  const memberOpen = canReadGuides(req.user);
  const staff = req.user?.role === "mentor" || req.user?.role === "admin";
  const guides = db.prepare("SELECT * FROM guides ORDER BY sort_order").all()
    .filter((guide) => (guide.audience || "member") !== "mentor" || staff)
    .map((guide) => {
      const audience = guide.audience || "member";
      const open = staff || (audience !== "mentor" && (guide.id === "using-cafen" ? Boolean(req.user) : memberOpen));
      return {
        id: guide.id,
        tag: guide.tag,
        audience,
        title: guide.title,
        titleZh: guide.title_zh,
        summary: guide.summary,
        summaryZh: guide.summary_zh,
        body: open ? guide.body : null,
        bodyZh: open ? guide.body_zh : null,
        locked: !open
      };
    });
  res.json({ guides });
});

app.get("/api/plans", (_req, res) => {
  const plans = db.prepare("SELECT * FROM plans ORDER BY sort_order").all().map((plan) => ({
    code: plan.code,
    name: plan.name,
    nameZh: plan.name_zh,
    description: plan.description,
    descriptionZh: plan.description_zh,
    priceCents: plan.price_cents,
    currency: plan.currency,
    tier: plan.tier,
    includesCertificates: Boolean(plan.includes_certificates),
    features: JSON.parse(plan.features_json),
    featuresZh: plan.features_zh_json ? JSON.parse(plan.features_zh_json) : null
  }));
  res.json({
    plans,
    priceNote: "Proposed sample prices. The sandbox gateway records the order and does not charge a card."
  });
});

app.post("/api/checkout", requireUser, wrap((req, res) => {
  const payment = createCheckout({
    user: req.user,
    planCode: text(req.body?.planCode, 40),
    pathId: text(req.body?.pathId, 40) || null
  });
  res.status(201).json({ payment });
}));

app.post("/api/checkout/:id/confirm", requireUser, wrap((req, res) => {
  const payment = confirmCheckout({ user: req.user, paymentId: Number(req.params.id) });
  res.json({ payment, user: publicUser(userById(req.user.id)) });
}));

app.get("/api/payments", requireUser, (req, res) => {
  res.json({ payments: listPayments(req.user.id) });
});

app.get("/api/certificates", requireUser, (req, res) => {
  res.json({ certificates: listCertificates(req.user.id) });
});

app.post("/api/certificates", requireUser, wrap(async (req, res) => {
  const result = await issueCertificate({
    user: req.user,
    certType: text(req.body?.type, 20),
    pathId: text(req.body?.pathId, 40) || null,
    lessonId: text(req.body?.lessonId, 40) || null
  });
  res.status(result.alreadyIssued ? 200 : 201).json(result);
}));

app.get("/api/certificates/:number/pdf", requireUser, wrap(async (req, res) => {
  const file = await certificatePdf(req.user, req.params.number, req.query.lang === "zh" ? "zh" : "en");
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${file.filename}"`);
  res.send(file.buffer);
}));

app.get("/api/certificates/:number", requireUser, wrap(async (req, res) => {
  const certificate = await certificateForOwner(req.user, req.params.number);
  res.json({ certificate });
}));

app.get("/api/verify/:number", (req, res) => {
  res.json(verifyCertificate(req.params.number));
});

app.post("/api/contact", wrap(async (req, res) => {
  const name = text(req.body?.name, 80);
  const email = text(req.body?.email, 120).toLowerCase();
  const organisation = text(req.body?.organisation, 120);
  const country = text(req.body?.country, 40);
  const body = text(req.body?.note, 4000);
  if (name.length < 2) throw new HttpError(400, "Enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (!isCountry(country)) throw new HttpError(400, "Choose a country.");
  if (body.length < 2) throw new HttpError(400, "Write what you would like to know.");
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const recent = db.prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE email = ? AND created_at > ?").get(email, since);
  if (recent.n >= 3) throw new HttpError(429, "Please wait before sending another message.");
  try {
    await sendContactMail({ name, email, organisation, country, body });
  } catch (error) {
    console.error(error.message);
    throw new HttpError(502, "The message could not be emailed. Please try again.");
  }
  db.prepare(`
    INSERT INTO contact_messages (name, email, organisation, country, body, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, email, organisation, country, body, new Date().toISOString());
  res.status(201).json({ ok: true });
}));

app.get("/api/admin/messages", requireAdmin, (_req, res) => {
  const messages = db.prepare(`
    SELECT id, name, email, organisation, country, body, created_at AS createdAt
    FROM contact_messages
    ORDER BY id DESC
  `).all();
  res.json({ messages });
});

app.get("/api/community", (req, res) => {
  const premium = Boolean(req.user);
  const events = db.prepare("SELECT * FROM events ORDER BY sort_order").all().map((event) => ({
    id: event.id,
    title: event.title,
    titleZh: event.title_zh,
    date: event.event_date,
    location: event.location,
    locationZh: event.location_zh,
    summary: premium || !event.premium_only ? event.summary : null,
    summaryZh: premium || !event.premium_only ? event.summary_zh : null,
    premiumOnly: Boolean(event.premium_only),
    locked: Boolean(event.premium_only) && !premium
  }));
  if (!req.user) return res.json({ members: [], events, introduction: null });
  const members = db.prepare(`
    SELECT users.id, users.company_name, users.company_about, users.country,
           introductions.headline, introductions.looking_for
    FROM users
    LEFT JOIN introductions ON introductions.user_id = users.id
    WHERE users.role = 'member'
      AND (
        (users.company_name IS NOT NULL AND trim(users.company_name) != '')
        OR (introductions.headline IS NOT NULL AND trim(introductions.headline) != '')
      )
    ORDER BY users.company_name COLLATE NOCASE
  `).all().map((member) => ({
    id: member.id,
    companyName: member.company_name || "",
    companyAbout: member.company_about || "",
    country: member.country || "",
    headline: member.headline || "",
    lookingFor: member.looking_for || ""
  }));
  const introduction = db.prepare("SELECT headline, looking_for AS lookingFor FROM introductions WHERE user_id = ?").get(req.user.id) || null;
  res.json({ members, events, introduction });
});

app.post("/api/community/introduction", requireUser, wrap((req, res) => {
  const headline = text(req.body?.headline, 120);
  const lookingFor = text(req.body?.lookingFor, 400);
  if (headline.length < 3) throw new HttpError(400, "Add a short headline for your introduction.");
  if (lookingFor.length < 3) throw new HttpError(400, "Say what kind of collaboration you are open to.");
  db.prepare(`
    INSERT INTO introductions (user_id, headline, looking_for, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET headline = excluded.headline, looking_for = excluded.looking_for, updated_at = excluded.updated_at
  `).run(req.user.id, headline, lookingFor, new Date().toISOString());
  res.json({ introduction: { headline, lookingFor } });
}));

const MEMBERSHIP_TIERS = ["free", "basic", "professional", "premium"];
const ACCOUNT_ROLES = ["member", "mentor", "admin"];

function memberIdsFor(mentorId) {
  return db.prepare("SELECT member_id FROM mentor_members WHERE mentor_id = ? ORDER BY member_id").all(mentorId).map((row) => row.member_id);
}

function saveMentorMembers(mentorId, memberIds) {
  const ids = [...new Set((Array.isArray(memberIds) ? memberIds : []).map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0 && id !== mentorId))];
  const allowed = ids.length
    ? new Set(db.prepare(`SELECT id FROM users WHERE role = 'member' AND id IN (${ids.map(() => "?").join(",")})`).all(...ids).map((row) => row.id))
    : new Set();
  db.prepare("DELETE FROM mentor_members WHERE mentor_id = ?").run(mentorId);
  const insert = db.prepare("INSERT INTO mentor_members (mentor_id, member_id) VALUES (?, ?)");
  for (const id of ids) if (allowed.has(id)) insert.run(mentorId, id);
}

function presentAccount(row) {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    country: row.country,
    companyName: row.company_name || "",
    companyAbout: row.company_about || "",
    membershipTier: row.membership_tier,
    role: row.role,
    memberIds: row.role === "mentor" || row.role === "admin" ? memberIdsFor(row.id) : [],
    createdAt: row.created_at
  };
}

app.get("/api/admin/users", requireAdmin, (req, res) => {
  const q = `%${text(req.query.q, 80).replace(/[%_]/g, "")}%`;
  const accounts = db.prepare(`
    SELECT id, email, full_name, country, company_name, company_about, membership_tier, role, created_at
    FROM users
    WHERE full_name LIKE ? COLLATE NOCASE OR email LIKE ? COLLATE NOCASE OR country LIKE ? COLLATE NOCASE OR company_name LIKE ? COLLATE NOCASE
    ORDER BY id DESC
    LIMIT 200
  `).all(q, q, q, q).map(presentAccount);
  res.json({ accounts });
});

app.post("/api/admin/users", requireAdmin, wrap((req, res) => {
  const fullName = text(req.body?.fullName, 80);
  const email = text(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password || "");
  const country = text(req.body?.country, 40);
  const membershipTier = text(req.body?.membershipTier, 20) || "free";
  const role = text(req.body?.role, 20) || "member";
  if (fullName.length < 2) throw new HttpError(400, "Enter your full name as it should appear on a certificate.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (password.length < 8) throw new HttpError(400, "Use a password of at least 8 characters.");
  if (!isCountry(country)) throw new HttpError(400, "Choose a country.");
  if (!MEMBERSHIP_TIERS.includes(membershipTier)) throw new HttpError(400, "Choose a membership.");
  if (!ACCOUNT_ROLES.includes(role)) throw new HttpError(400, "Choose a role.");
  if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) throw new HttpError(409, "An account with that email already exists.");
  const info = db.prepare(`
    INSERT INTO users (email, password_hash, full_name, country, membership_tier, role, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(email, hashPassword(password), fullName, country, membershipTier, role, new Date().toISOString());
  res.status(201).json({ user: presentAccount(userById(Number(info.lastInsertRowid))) });
}));

app.delete("/api/admin/users/:id", requireAdmin, wrap((req, res) => {
  const account = userById(Number(req.params.id));
  if (!account) throw new HttpError(404, "Account not found.");
  if (account.id === req.user.id) throw new HttpError(400, "You cannot delete your own account.");
  if (account.role === "admin") {
    const others = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND id != ?").get(account.id).n;
    if (!others) throw new HttpError(400, "Keep at least one admin account.");
  }
  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM payments WHERE user_id = ?").run(account.id);
    db.prepare("DELETE FROM certificates WHERE user_id = ?").run(account.id);
    db.prepare("DELETE FROM users WHERE id = ?").run(account.id);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  res.json({ ok: true });
}));

app.patch("/api/admin/users/:id", requireAdmin, wrap((req, res) => {
  const account = userById(Number(req.params.id));
  if (!account) throw new HttpError(404, "Account not found.");
  const membershipTier = text(req.body?.membershipTier, 20);
  const role = text(req.body?.role, 20);
  const companyName = text(req.body?.companyName, 120);
  const companyAbout = text(req.body?.companyAbout, 400);
  if (!MEMBERSHIP_TIERS.includes(membershipTier)) throw new HttpError(400, "Choose a membership.");
  if (!ACCOUNT_ROLES.includes(role)) throw new HttpError(400, "Choose a role.");
  if (account.id === req.user.id && role !== "admin") throw new HttpError(400, "You cannot remove your own admin access.");
  if (account.role === "admin" && role !== "admin") {
    const others = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND id != ?").get(account.id).n;
    if (!others) throw new HttpError(400, "Keep at least one admin account.");
  }
  transaction(() => {
    db.prepare("UPDATE users SET membership_tier = ?, role = ?, company_name = ?, company_about = ? WHERE id = ?").run(membershipTier, role, companyName, companyAbout, account.id);
    if ((role === "mentor" || role === "admin") && Array.isArray(req.body?.memberIds)) saveMentorMembers(account.id, req.body.memberIds);
    if (role !== "mentor" && role !== "admin") db.prepare("DELETE FROM mentor_members WHERE mentor_id = ?").run(account.id);
    if (role !== "member") db.prepare("DELETE FROM mentor_members WHERE member_id = ?").run(account.id);
  });
  res.json({ user: presentAccount(userById(account.id)) });
}));

const PATH_LEVELS = ["Foundation", "Intermediate"];

function slugId(value, fallback) {
  const base = text(value, 48).toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24);
  return base || fallback;
}

function uniquePathId(title) {
  const base = slugId(title, "PATH");
  let id = base;
  let n = 2;
  while (db.prepare("SELECT id FROM learning_paths WHERE id = ?").get(id)) id = `${base}-${n++}`.slice(0, 32);
  return id;
}

function uniqueLessonId(pathId, title, reserved) {
  const stem = text(title, 40).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "part";
  const prefix = text(pathId, 16).toLowerCase();
  let id = `${prefix}-${stem}`.slice(0, 48);
  let n = 2;
  while (reserved.has(id) || db.prepare("SELECT id FROM lessons WHERE id = ?").get(id)) {
    id = `${prefix}-${stem}-${n++}`.slice(0, 48);
  }
  reserved.add(id);
  return id;
}

function readQuiz(value) {
  if (!Array.isArray(value)) return [];
  return value.map((question, index) => {
    const prompt = text(question?.prompt, 300);
    const choices = (Array.isArray(question?.choices) ? question.choices : []).map((choice) => text(choice, 200)).filter(Boolean).slice(0, 4);
    if (!prompt || choices.length < 2) return null;
    const answer = Math.min(Math.max(Number(question?.answer) || 0, 0), choices.length - 1);
    const choicesZh = (Array.isArray(question?.choicesZh) ? question.choicesZh : []).map((choice) => text(choice, 200)).slice(0, choices.length);
    return {
      id: text(question?.id, 40) || `q${index + 1}`,
      prompt,
      promptZh: text(question?.promptZh, 300) || null,
      choices,
      choicesZh: choicesZh.some(Boolean) ? choices.map((_, choiceIndex) => choicesZh[choiceIndex] || choices[choiceIndex]) : null,
      answer
    };
  }).filter(Boolean);
}

function presentAdminLesson(row) {
  let quiz = [];
  if (row.quiz_json) {
    try { quiz = JSON.parse(row.quiz_json); } catch { quiz = []; }
  }
  return {
    id: row.id,
    title: row.title,
    titleZh: row.title_zh,
    summary: row.summary,
    summaryZh: row.summary_zh || "",
    body: row.body,
    bodyZh: row.body_zh || "",
    kind: row.kind,
    media: readStoredMedia(row.media_json),
    quiz
  };
}

function presentAdminPath(row) {
  const lessons = db.prepare("SELECT * FROM lessons WHERE path_id = ? ORDER BY position").all(row.id).map(presentAdminLesson);
  return {
    id: row.id,
    number: row.number,
    category: row.category,
    level: row.level,
    title: row.title,
    titleZh: row.title_zh,
    description: row.description,
    descriptionZh: row.description_zh || "",
    duration: row.duration,
    status: row.status === "draft" ? "draft" : "published",
    createdBy: row.created_by ? Number(row.created_by) : null,
    lessons
  };
}

function pathFields(body, existing) {
  const title = text(body?.title, 120);
  if (!title) throw new HttpError(400, "Enter a title.");
  const level = PATH_LEVELS.includes(body?.level) ? body.level : (existing?.level || "Foundation");
  return {
    title,
    titleZh: text(body?.titleZh, 120) || title,
    description: text(body?.description, 800),
    descriptionZh: text(body?.descriptionZh, 800) || text(body?.description, 800),
    category: text(body?.category, 40) || existing?.category || "TECHNOLOGY",
    level,
    duration: text(body?.duration, 80) || existing?.duration || ""
  };
}

function lessonFields(item) {
  const title = text(item?.title, 160);
  if (!title) throw new HttpError(400, "Enter a title.");
  const kind = item?.kind === "assessment" ? "assessment" : "material";
  const quiz = kind === "assessment" ? readQuiz(item?.quiz) : [];
  if (kind === "assessment" && !quiz.length) throw new HttpError(400, "An assessment needs at least one question.");
  return {
    title,
    titleZh: text(item?.titleZh, 160) || title,
    summary: text(item?.summary, 400),
    summaryZh: text(item?.summaryZh, 400) || text(item?.summary, 400),
    body: cleanLessonBody(item?.body),
    bodyZh: cleanLessonBody(item?.bodyZh) || cleanLessonBody(item?.body),
    kind,
    quizJson: quiz.length ? JSON.stringify(quiz) : null,
    media: readStoredMedia([
      ...(Array.isArray(item?.media) ? item.media : []),
      ...mediaRefsIn(item?.body),
      ...mediaRefsIn(item?.bodyZh)
    ])
  };
}

function mediaNamesFor(pathId) {
  if (!pathId) return [];
  return db.prepare("SELECT media_json FROM lessons WHERE path_id = ?").all(pathId).flatMap((row) => filenamesIn(row.media_json));
}

function releaseDropped(before, after) {
  const kept = new Set(after);
  releaseFiles(before.filter((name) => !kept.has(name)));
}

function saveLessons(pathId, items) {
  const list = Array.isArray(items) ? items : [];
  const existing = new Set(db.prepare("SELECT id FROM lessons WHERE path_id = ?").all(pathId).map((row) => row.id));
  db.prepare("UPDATE lessons SET position = position + 1000 WHERE path_id = ?").run(pathId);
  const reserved = new Set(existing);
  const keep = new Set();
  list.forEach((item, position) => {
    const fields = lessonFields(item);
    const currentId = text(item?.id, 48);
    if (currentId && existing.has(currentId)) {
      db.prepare(`
        UPDATE lessons
        SET position = ?, title = ?, title_zh = ?, summary = ?, summary_zh = ?, body = ?, body_zh = ?, kind = ?, quiz_json = ?, media_json = ?
        WHERE id = ? AND path_id = ?
      `).run(position, fields.title, fields.titleZh, fields.summary, fields.summaryZh, fields.body, fields.bodyZh, fields.kind, fields.quizJson, JSON.stringify(fields.media), currentId, pathId);
      keep.add(currentId);
      return;
    }
    const id = uniqueLessonId(pathId, fields.title, reserved);
    db.prepare(`
      INSERT INTO lessons (id, path_id, position, title, title_zh, summary, summary_zh, body, body_zh, kind, quiz_json, media_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, pathId, position, fields.title, fields.titleZh, fields.summary, fields.summaryZh, fields.body, fields.bodyZh, fields.kind, fields.quizJson, JSON.stringify(fields.media));
    keep.add(id);
  });
  for (const id of existing) {
    if (keep.has(id)) continue;
    db.prepare("DELETE FROM lesson_progress WHERE lesson_id = ?").run(id);
    db.prepare("UPDATE certificates SET lesson_id = NULL WHERE lesson_id = ?").run(id);
    db.prepare("DELETE FROM lessons WHERE id = ?").run(id);
  }
}

function removePath(id) {
  const lessonIds = db.prepare("SELECT id FROM lessons WHERE path_id = ?").all(id).map((row) => row.id);
  for (const lessonId of lessonIds) {
    db.prepare("DELETE FROM lesson_progress WHERE lesson_id = ?").run(lessonId);
    db.prepare("UPDATE certificates SET lesson_id = NULL WHERE lesson_id = ?").run(lessonId);
  }
  db.prepare("UPDATE certificates SET path_id = NULL WHERE path_id = ?").run(id);
  db.prepare("UPDATE payments SET path_id = NULL WHERE path_id = ?").run(id);
  db.prepare("DELETE FROM path_entitlements WHERE path_id = ?").run(id);
  db.prepare("DELETE FROM lessons WHERE path_id = ?").run(id);
  db.prepare("DELETE FROM learning_paths WHERE id = ?").run(id);
}

app.post("/api/admin/media", requireStaff, express.raw({ type: () => true, limit: "80mb" }), wrap((req, res) => {
  let original = "";
  try { original = decodeURIComponent(String(req.get("x-filename") || "")); } catch { original = ""; }
  const saved = saveUpload(req.body, original);
  res.status(201).json(saved);
}));

app.get("/media/:filename", (req, res) => {
  const file = mediaPath(req.params.filename);
  if (!file) return res.status(404).end();
  res.setHeader("Content-Type", mediaType(req.params.filename));
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.sendFile(file);
});

function pathStatus(body) {
  return body?.status === "published" ? "published" : "draft";
}

app.get("/api/admin/paths", requireStaff, (req, res) => {
  const own = req.user.role !== "admin" || req.query.scope === "own";
  const rows = own
    ? db.prepare("SELECT * FROM learning_paths WHERE created_by = ? ORDER BY sort_order, id").all(String(req.user.id))
    : db.prepare("SELECT * FROM learning_paths ORDER BY sort_order, id").all();
  res.json({ paths: rows.map(presentAdminPath) });
});

app.post("/api/admin/paths", requireStaff, wrap((req, res) => {
  const fields = pathFields(req.body);
  const id = uniquePathId(fields.title);
  const status = pathStatus(req.body);
  const sortOrder = (db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS n FROM learning_paths").get().n || 0) + 1;
  const prefix = slugId(fields.title, "CP").replace(/-/g, "").slice(0, 4) || "CP";
  transaction(() => {
    db.prepare(`
      INSERT INTO learning_paths (id, number, category, level, title, title_zh, description, description_zh, color, icon, cert_prefix, duration, sort_order, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'blue', 'sparkles', ?, ?, ?, ?, ?)
    `).run(id, String(sortOrder).padStart(2, "0"), fields.category, fields.level, fields.title, fields.titleZh, fields.description, fields.descriptionZh, prefix, fields.duration || `${(req.body?.lessons || []).length} lessons`, sortOrder, status, String(req.user.id));
    saveLessons(id, req.body?.lessons);
  });
  const row = db.prepare("SELECT * FROM learning_paths WHERE id = ?").get(id);
  res.status(201).json({ path: presentAdminPath(row) });
}));

app.patch("/api/admin/paths/:id", requireStaff, wrap((req, res) => {
  const existing = db.prepare("SELECT * FROM learning_paths WHERE id = ?").get(req.params.id);
  if (!existing) throw new HttpError(404, "Learning path not found.");
  if (!canManagePath(req.user, existing)) throw new HttpError(403, "You can only edit a course you created.");
  const fields = pathFields(req.body, existing);
  const status = pathStatus(req.body);
  const beforeMedia = mediaNamesFor(existing.id);
  transaction(() => {
    db.prepare(`
      UPDATE learning_paths
      SET category = ?, level = ?, title = ?, title_zh = ?, description = ?, description_zh = ?, duration = ?, status = ?
      WHERE id = ?
    `).run(fields.category, fields.level, fields.title, fields.titleZh, fields.description, fields.descriptionZh, fields.duration || existing.duration, status, existing.id);
    if (Array.isArray(req.body?.lessons)) saveLessons(existing.id, req.body.lessons);
  });
  releaseDropped(beforeMedia, mediaNamesFor(existing.id));
  res.json({ path: presentAdminPath(db.prepare("SELECT * FROM learning_paths WHERE id = ?").get(existing.id)) });
}));

function presentHeritage(row) {
  return {
    id: row.id,
    title: row.title,
    titleZh: row.title_zh || "",
    body: row.body,
    bodyZh: row.body_zh || "",
    media: readStoredMedia(row.media_json),
    sortOrder: row.sort_order
  };
}

function heritageFields(body) {
  const title = text(body?.title, 160);
  const itemBody = text(body?.body, 4000);
  if (!title) throw new HttpError(400, "Enter an English title.");
  if (!itemBody) throw new HttpError(400, "Enter the English text.");
  const media = readStoredMedia(body?.media);
  return { title, titleZh: text(body?.titleZh, 160), body: itemBody, bodyZh: text(body?.bodyZh, 4000), media, mediaJson: JSON.stringify(media) };
}

function uniqueHeritageId(title) {
  const base = slugId(title, "HERITAGE").toLowerCase();
  let id = base;
  let n = 2;
  while (db.prepare("SELECT id FROM heritage_items WHERE id = ?").get(id)) id = `${base}-${n++}`.slice(0, 32);
  return id;
}

app.get("/api/heritage", (_req, res) => {
  const rows = db.prepare("SELECT * FROM heritage_items ORDER BY sort_order, id").all();
  res.json({ items: rows.map(presentHeritage) });
});

app.get("/api/admin/heritage", requireAdmin, (_req, res) => {
  const rows = db.prepare("SELECT * FROM heritage_items ORDER BY sort_order, id").all();
  res.json({ items: rows.map(presentHeritage) });
});

app.post("/api/admin/heritage", requireAdmin, wrap((req, res) => {
  const fields = heritageFields(req.body);
  const id = uniqueHeritageId(fields.title);
  const sortOrder = (db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS n FROM heritage_items").get().n || 0) + 1;
  db.prepare("INSERT INTO heritage_items (id, title, title_zh, body, body_zh, media_json, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, fields.title, fields.titleZh, fields.body, fields.bodyZh, fields.mediaJson, sortOrder);
  res.status(201).json({ item: presentHeritage(db.prepare("SELECT * FROM heritage_items WHERE id = ?").get(id)) });
}));

app.patch("/api/admin/heritage/:id", requireAdmin, wrap((req, res) => {
  const existing = db.prepare("SELECT * FROM heritage_items WHERE id = ?").get(req.params.id);
  if (!existing) throw new HttpError(404, "That heritage item was not found.");
  const before = filenamesIn(existing.media_json);
  const fields = heritageFields(req.body);
  db.prepare("UPDATE heritage_items SET title = ?, title_zh = ?, body = ?, body_zh = ?, media_json = ? WHERE id = ?").run(fields.title, fields.titleZh, fields.body, fields.bodyZh, fields.mediaJson, existing.id);
  releaseFiles(before.filter((name) => !filenamesIn(fields.media).includes(name)));
  res.json({ item: presentHeritage(db.prepare("SELECT * FROM heritage_items WHERE id = ?").get(existing.id)) });
}));

app.delete("/api/admin/heritage/:id", requireAdmin, wrap((req, res) => {
  const existing = db.prepare("SELECT * FROM heritage_items WHERE id = ?").get(req.params.id);
  if (!existing) throw new HttpError(404, "That heritage item was not found.");
  db.prepare("DELETE FROM heritage_items WHERE id = ?").run(existing.id);
  releaseFiles(filenamesIn(existing.media_json));
  res.json({ ok: true });
}));

app.delete("/api/admin/paths/:id", requireStaff, wrap((req, res) => {
  const existing = db.prepare("SELECT * FROM learning_paths WHERE id = ?").get(req.params.id);
  if (!existing) throw new HttpError(404, "Learning path not found.");
  if (!canManagePath(req.user, existing)) throw new HttpError(403, "You can only edit a course you created.");
  const beforeMedia = mediaNamesFor(existing.id);
  transaction(() => removePath(existing.id));
  releaseDropped(beforeMedia, []);
  res.json({ ok: true });
}));

app.get("/api/admin/overview", requireAdmin, (req, res) => {
  const count = (sql) => db.prepare(sql).get().n;
  const members = db.prepare(`
    SELECT id, email, full_name, country, membership_tier, role, created_at,
      (SELECT COUNT(*) FROM certificates WHERE certificates.user_id = users.id AND certificates.revoked_at IS NULL) AS active_certificates
    FROM users
    ORDER BY id DESC
    LIMIT 200
  `).all().map((row) => ({
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    country: row.country,
    membershipTier: row.membership_tier,
    role: row.role,
    createdAt: row.created_at,
    activeCertificates: row.active_certificates
  }));
  const orders = db.prepare(`
    SELECT payments.id, payments.amount_cents, payments.currency, payments.status, payments.created_at, payments.paid_at, payments.path_id,
      plans.name AS plan_name, plans.name_zh AS plan_name_zh, users.full_name, users.email
    FROM payments
    JOIN plans ON plans.code = payments.plan_code
    JOIN users ON users.id = payments.user_id
    ORDER BY payments.id DESC
    LIMIT 100
  `).all().map((row) => ({
    id: row.id,
    amountCents: row.amount_cents,
    currency: row.currency,
    status: row.status,
    createdAt: row.created_at,
    paidAt: row.paid_at,
    pathId: row.path_id,
    planName: row.plan_name,
    planNameZh: row.plan_name_zh,
    fullName: row.full_name,
    email: row.email
  }));
  res.json({
    counts: {
      members: count("SELECT COUNT(*) AS n FROM users WHERE role = 'member'"),
      certificates: count("SELECT COUNT(*) AS n FROM certificates"),
      validCertificates: count("SELECT COUNT(*) AS n FROM certificates WHERE revoked_at IS NULL"),
      revokedCertificates: count("SELECT COUNT(*) AS n FROM certificates WHERE revoked_at IS NOT NULL"),
      orders: count("SELECT COUNT(*) AS n FROM payments"),
      paidOrders: count("SELECT COUNT(*) AS n FROM payments WHERE status = 'paid'")
    },
    members,
    orders
  });
});

app.get("/api/admin/certificates", requireAdmin, (req, res) => {
  res.json({ certificates: searchCertificates(String(req.query.q || "")) });
});

app.post("/api/admin/certificates/:number/revoke", requireAdmin, wrap((req, res) => {
  res.json({ certificate: revokeCertificate(req.params.number, text(req.body?.reason, 300)) });
}));

app.post("/api/admin/certificates/:number/restore", requireAdmin, wrap((req, res) => {
  res.json({ certificate: restoreCertificate(req.params.number) });
}));

app.get("/api/mentor/progress", requireStaff, wrap((req, res) => {
  if (req.user.role !== "mentor" && req.user.role !== "admin") throw new HttpError(403, "Admin access is required.");
  const people = db.prepare(`
    SELECT users.id, users.full_name, users.country
    FROM mentor_members
    JOIN users ON users.id = mentor_members.member_id
    WHERE mentor_members.mentor_id = ?
    ORDER BY users.full_name COLLATE NOCASE
  `).all(req.user.id);
  const courses = db.prepare("SELECT * FROM learning_paths ORDER BY sort_order, id").all();
  const members = people.map((person) => {
    const paths = courses.flatMap((course) => {
      const mine = String(course.created_by) === String(req.user.id);
      const lessons = db.prepare(`
        SELECT lessons.id, lessons.title, lessons.title_zh, lessons.kind, lesson_progress.quiz_score, lesson_progress.completed_at,
               lesson_reads.block_en, lesson_reads.block_zh
        FROM lessons
        LEFT JOIN lesson_progress ON lesson_progress.lesson_id = lessons.id AND lesson_progress.user_id = ?
        LEFT JOIN lesson_reads ON lesson_reads.lesson_id = lessons.id AND lesson_reads.user_id = ?
        WHERE lessons.path_id = ?
        ORDER BY lessons.position
      `).all(person.id, person.id, course.id);
      const completed = lessons.filter((lesson) => lesson.completed_at).length;
      const stopped = lessons.some((lesson) => !lesson.completed_at && (Number(lesson.block_en) > 0 || Number(lesson.block_zh) > 0));
      const certificate = db.prepare(`
        SELECT certificate_number, revoked_at FROM certificates
        WHERE user_id = ? AND path_id = ? AND cert_type = 'path'
        ORDER BY issued_at DESC LIMIT 1
      `).get(person.id, course.id);
      if (!mine && completed === 0 && !certificate && !stopped) return [];
      if (!mine && course.status === "draft") return [];
      return [{
        id: course.id,
        title: course.title,
        titleZh: course.title_zh,
        status: course.status === "draft" ? "draft" : "published",
        lessonCount: lessons.length,
        completedCount: completed,
        lessons: lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          titleZh: lesson.title_zh,
          completed: Boolean(lesson.completed_at),
          score: lesson.kind === "assessment" && lesson.quiz_score != null ? lesson.quiz_score : null,
          stopped: !lesson.completed_at && (Number(lesson.block_en) > 0 || Number(lesson.block_zh) > 0)
        })),
        certificate: certificate ? { number: certificate.certificate_number, status: certificate.revoked_at ? "revoked" : "valid" } : null
      }];
    });
    return { id: person.id, fullName: person.full_name, country: person.country, paths };
  });
  res.json({ members });
}));

app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found." });
});

app.use((error, _req, res, _next) => {
  if (error instanceof HttpError) return res.status(error.status).json({ error: error.message });
  if (error.status === 413 || error.type === "entity.too.large") return res.status(413).json({ error: "That file is too large." });
  console.error(error);
  res.status(500).json({ error: "Something went wrong." });
});

const port = Number(process.env.PORT || 8787);
app.listen(port, "127.0.0.1", () => {
  console.log(`CAFEN API listening on http://127.0.0.1:${port}`);
});
