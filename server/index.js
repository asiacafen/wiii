import express from "express";
import { COUNTRIES } from "./catalog.js";
import {
  attachUser,
  checkPassword,
  clearSession,
  hashPassword,
  publicUser,
  requireAdmin,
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
  gradeQuiz,
  isCountry,
  pathProgress,
  publicQuiz,
  userById
} from "./db.js";
import { HttpError } from "./errors.js";
import { confirmCheckout, createCheckout, listPayments } from "./payments.js";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(attachUser);

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function text(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

function maskName(name) {
  return String(name || "").trim().split(/\s+/).filter(Boolean).map((part) => {
    const first = Array.from(part)[0] || "*";
    return `${first}***`;
  }).join(" ");
}

function mapPath(row, user) {
  const progress = user ? pathProgress(user.id, row.id) : { completed: 0, total: 0 };
  const total = db.prepare("SELECT COUNT(*) AS total FROM lessons WHERE path_id = ?").get(row.id).total;
  const certificate = user ? activeCertificate(user.id, { pathId: row.id, certType: "path" }) : null;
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
      : null
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/auth/register", wrap((req, res) => {
  const fullName = text(req.body?.fullName, 80);
  const email = text(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password || "");
  const country = text(req.body?.country, 40);
  if (fullName.length < 2) throw new HttpError(400, "Enter your full name as it should appear on a certificate.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (password.length < 8) throw new HttpError(400, "Use a password of at least 8 characters.");
  if (!isCountry(country)) throw new HttpError(400, "Choose a country.");
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) throw new HttpError(409, "An account with that email already exists.");
  const info = db.prepare(`
    INSERT INTO users (email, password_hash, full_name, country, membership_tier, role, created_at)
    VALUES (?, ?, ?, ?, 'free', 'member', ?)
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
  res.json({ user: publicUser(req.user), countries: COUNTRIES });
});

app.patch("/api/account", requireUser, wrap((req, res) => {
  const fullName = text(req.body?.fullName, 80);
  const email = text(req.body?.email, 120).toLowerCase();
  const country = text(req.body?.country, 40);
  const currentPassword = String(req.body?.currentPassword || "");
  const newPassword = String(req.body?.newPassword || "");
  if (fullName.length < 2) throw new HttpError(400, "Enter your full name as it should appear on a certificate.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (!isCountry(country)) throw new HttpError(400, "Choose a country.");
  const taken = db.prepare("SELECT id FROM users WHERE email = ? AND id != ?").get(email, req.user.id);
  if (taken) throw new HttpError(409, "An account with that email already exists.");
  if (newPassword) {
    if (newPassword.length < 8) throw new HttpError(400, "Use a password of at least 8 characters.");
    if (!checkPassword(currentPassword, req.user.password_hash)) throw new HttpError(400, "Current password is incorrect.");
    db.prepare("UPDATE users SET full_name = ?, email = ?, country = ?, password_hash = ? WHERE id = ?")
      .run(fullName, email, country, hashPassword(newPassword), req.user.id);
  } else {
    db.prepare("UPDATE users SET full_name = ?, email = ?, country = ? WHERE id = ?")
      .run(fullName, email, country, req.user.id);
  }
  res.json({ user: publicUser(userById(req.user.id)) });
}));

app.get("/api/paths", (req, res) => {
  const rows = db.prepare("SELECT * FROM learning_paths ORDER BY sort_order").all();
  res.json({ paths: rows.map((row) => mapPath(row, req.user)) });
});

app.get("/api/paths/:id", wrap((req, res) => {
  const row = db.prepare("SELECT * FROM learning_paths WHERE id = ?").get(req.params.id);
  if (!row) throw new HttpError(404, "Learning path not found.");
  const access = canAccessPath(req.user, row.id);
  const lessons = db.prepare("SELECT * FROM lessons WHERE path_id = ? ORDER BY position").all(row.id).map((lesson) => {
    const progress = req.user
      ? db.prepare("SELECT quiz_score FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").get(req.user.id, lesson.id)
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
      kind: lesson.kind,
      completed: Boolean(progress),
      score: progress?.quiz_score ?? null,
      quiz: access && lesson.kind === "assessment" && !progress ? publicQuiz(lesson.quiz_json) : null
    };
  });
  res.json({ path: { ...mapPath(row, req.user), lessons } });
}));

app.post("/api/paths/:pathId/lessons/:lessonId/complete", requireUser, wrap((req, res) => {
  const lesson = db.prepare("SELECT * FROM lessons WHERE id = ? AND path_id = ?").get(req.params.lessonId, req.params.pathId);
  if (!lesson) throw new HttpError(404, "Lesson not found.");
  if (!canAccessPath(req.user, lesson.path_id)) throw new HttpError(403, "This path is not included in your membership yet.");

  if (lesson.kind === "assessment") {
    const result = gradeQuiz(lesson.quiz_json, req.body?.answers || {});
    if (!result.passed) {
      return res.json({ completed: false, passed: false, score: result.score, correct: result.correct, total: result.total });
    }
    db.prepare(`
      INSERT INTO lesson_progress (user_id, lesson_id, quiz_score, completed_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET quiz_score = excluded.quiz_score, completed_at = excluded.completed_at
    `).run(req.user.id, lesson.id, result.score, new Date().toISOString());
    return res.json({ completed: true, passed: true, score: result.score });
  }

  db.prepare(`
    INSERT INTO lesson_progress (user_id, lesson_id, quiz_score, completed_at)
    VALUES (?, ?, NULL, ?)
    ON CONFLICT(user_id, lesson_id) DO NOTHING
  `).run(req.user.id, lesson.id, new Date().toISOString());
  res.json({ completed: true, passed: true });
}));

app.get("/api/guidance", (req, res) => {
  const open = canReadGuides(req.user);
  const guides = db.prepare("SELECT * FROM guides ORDER BY sort_order").all().map((guide) => ({
    id: guide.id,
    tag: guide.tag,
    title: guide.title,
    titleZh: guide.title_zh,
    summary: guide.summary,
    summaryZh: guide.summary_zh,
    body: open ? guide.body : null,
    bodyZh: open ? guide.body_zh : null,
    locked: !open
  }));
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

app.get("/api/community", (req, res) => {
  const premium = req.user?.membership_tier === "premium" || req.user?.role === "admin";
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
  if (!req.user) return res.json({ members: [], events });
  const members = db.prepare(`
    SELECT id, full_name, country
    FROM users
    WHERE role = 'member'
    ORDER BY created_at DESC
  `).all().map((member) => ({
    id: member.id,
    displayName: maskName(member.full_name),
    country: member.country
  }));
  res.json({ members, events });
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
const ACCOUNT_ROLES = ["member", "admin"];

function presentAccount(row) {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    country: row.country,
    membershipTier: row.membership_tier,
    role: row.role,
    createdAt: row.created_at
  };
}

app.get("/api/admin/users", requireAdmin, (req, res) => {
  const q = `%${text(req.query.q, 80).replace(/[%_]/g, "")}%`;
  const accounts = db.prepare(`
    SELECT id, email, full_name, country, membership_tier, role, created_at
    FROM users
    WHERE full_name LIKE ? COLLATE NOCASE OR email LIKE ? COLLATE NOCASE OR country LIKE ? COLLATE NOCASE
    ORDER BY id DESC
    LIMIT 200
  `).all(q, q, q).map(presentAccount);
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
  if (!MEMBERSHIP_TIERS.includes(membershipTier)) throw new HttpError(400, "Choose a membership.");
  if (!ACCOUNT_ROLES.includes(role)) throw new HttpError(400, "Choose a role.");
  if (account.id === req.user.id && role !== "admin") throw new HttpError(400, "You cannot remove your own admin access.");
  if (account.role === "admin" && role !== "admin") {
    const others = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND id != ?").get(account.id).n;
    if (!others) throw new HttpError(400, "Keep at least one admin account.");
  }
  db.prepare("UPDATE users SET membership_tier = ?, role = ? WHERE id = ?").run(membershipTier, role, account.id);
  res.json({ user: presentAccount(userById(account.id)) });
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

app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found." });
});

app.use((error, _req, res, _next) => {
  if (error instanceof HttpError) return res.status(error.status).json({ error: error.message });
  console.error(error);
  res.status(500).json({ error: "Something went wrong." });
});

const port = Number(process.env.PORT || 8787);
app.listen(port, "127.0.0.1", () => {
  console.log(`CAFEN API listening on http://127.0.0.1:${port}`);
});
