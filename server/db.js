import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import { COUNTRIES, DEMO_ADMIN, events, guides, paths, plans } from "./catalog.js";
import { eventZh, guideZh, lessonZh, pathZh, planZh, quizZh } from "./catalog-zh.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");
fs.mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(path.join(dataDir, "cafen.db"));
db.exec("PRAGMA foreign_keys = ON");
try {
  db.exec("PRAGMA journal_mode = WAL");
} catch {
  // WAL is an optimisation. The default journal still keeps the records.
}

export function transaction(fn) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // The original error is the one the caller needs.
    }
    throw error;
  }
}

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    country TEXT NOT NULL,
    membership_tier TEXT NOT NULL DEFAULT 'free',
    role TEXT NOT NULL DEFAULT 'member',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS learning_paths (
    id TEXT PRIMARY KEY,
    number TEXT NOT NULL,
    category TEXT NOT NULL,
    level TEXT NOT NULL,
    title TEXT NOT NULL,
    title_zh TEXT NOT NULL,
    description TEXT NOT NULL,
    color TEXT NOT NULL,
    icon TEXT NOT NULL,
    cert_prefix TEXT NOT NULL,
    duration TEXT NOT NULL,
    sort_order INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    path_id TEXT NOT NULL REFERENCES learning_paths(id),
    position INTEGER NOT NULL,
    title TEXT NOT NULL,
    title_zh TEXT NOT NULL,
    summary TEXT NOT NULL,
    body TEXT NOT NULL,
    kind TEXT NOT NULL,
    quiz_json TEXT,
    UNIQUE(path_id, position)
  );

  CREATE TABLE IF NOT EXISTS guides (
    id TEXT PRIMARY KEY,
    tag TEXT NOT NULL,
    title TEXT NOT NULL,
    title_zh TEXT NOT NULL,
    summary TEXT NOT NULL,
    body TEXT NOT NULL,
    sort_order INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    title_zh TEXT NOT NULL,
    event_date TEXT NOT NULL,
    location TEXT NOT NULL,
    summary TEXT NOT NULL,
    premium_only INTEGER NOT NULL,
    sort_order INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    organisation TEXT NOT NULL,
    country TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS path_notes (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    path_id TEXT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, path_id)
  );

  CREATE TABLE IF NOT EXISTS lesson_progress (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id TEXT NOT NULL REFERENCES lessons(id),
    quiz_score INTEGER,
    completed_at TEXT NOT NULL,
    PRIMARY KEY (user_id, lesson_id)
  );

  CREATE TABLE IF NOT EXISTS path_entitlements (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    path_id TEXT NOT NULL REFERENCES learning_paths(id),
    source TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, path_id)
  );

  CREATE TABLE IF NOT EXISTS plans (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price_cents INTEGER NOT NULL,
    currency TEXT NOT NULL,
    tier TEXT,
    includes_certificates INTEGER NOT NULL,
    features_json TEXT NOT NULL,
    sort_order INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    plan_code TEXT NOT NULL REFERENCES plans(code),
    path_id TEXT REFERENCES learning_paths(id),
    amount_cents INTEGER NOT NULL,
    currency TEXT NOT NULL,
    status TEXT NOT NULL,
    gateway TEXT NOT NULL,
    gateway_ref TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    paid_at TEXT
  );

  CREATE TABLE IF NOT EXISTS certificate_sequences (
    prefix TEXT NOT NULL,
    year INTEGER NOT NULL,
    last_number INTEGER NOT NULL,
    PRIMARY KEY (prefix, year)
  );

  CREATE TABLE IF NOT EXISTS certificates (
    id INTEGER PRIMARY KEY,
    certificate_number TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    path_id TEXT REFERENCES learning_paths(id),
    lesson_id TEXT REFERENCES lessons(id),
    cert_type TEXT NOT NULL,
    holder_name TEXT NOT NULL,
    path_title TEXT NOT NULL,
    lesson_title TEXT,
    issued_at TEXT NOT NULL,
    revoked_at TEXT,
    revoke_reason TEXT,
    signatory TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS introductions (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    headline TEXT NOT NULL,
    looking_for TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_cert_path_active
    ON certificates(user_id, path_id)
    WHERE revoked_at IS NULL AND cert_type = 'path';

  CREATE UNIQUE INDEX IF NOT EXISTS idx_cert_lesson_active
    ON certificates(user_id, lesson_id)
    WHERE revoked_at IS NULL AND cert_type = 'lesson';
`);

const TIER_RANK = { free: 0, basic: 1, professional: 2, premium: 3 };

export function tierRank(tier) {
  return TIER_RANK[tier] ?? 0;
}

export function entitlementFor(userId, pathId) {
  return db.prepare("SELECT source FROM path_entitlements WHERE user_id = ? AND path_id = ?").get(userId, pathId) || null;
}

export const REGISTER_CLOSES_AT = "2026-12-30T23:59:00+08:00";

export function registrationOpen(now = Date.now()) {
  return now <= Date.parse(REGISTER_CLOSES_AT);
}

export function canAccessPath(user) {
  return Boolean(user);
}

export function canCertifyPath(user) {
  return Boolean(user);
}

export function canReadGuides(user) {
  return Boolean(user);
}

function ensureColumn(table, column) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((item) => item.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} TEXT`);
}

function quizPayload(lesson) {
  if (!lesson.quiz) return null;
  const translated = quizZh[lesson.id] || [];
  return JSON.stringify(lesson.quiz.map((question, index) => ({
    ...question,
    promptZh: translated[index]?.prompt || null,
    choicesZh: translated[index]?.choices || null
  })));
}

function seedHeritage() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS heritage_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      title_zh TEXT,
      body TEXT NOT NULL,
      body_zh TEXT,
      sort_order INTEGER NOT NULL
    )
  `);
  ensureColumn("heritage_items", "media_json");
  const insert = db.prepare(`
    INSERT OR IGNORE INTO heritage_items (id, title, title_zh, body, body_zh, sort_order)
    VALUES (@id, @title, @titleZh, @body, @bodyZh, @sortOrder)
  `);
  const items = [
    ["paper-cutting", "Chinese Paper Cutting: Poetry Carved in Crimson", "中国剪纸：刻在朱红里的诗", "One snip, one fold, and a plain sheet of vibrant red paper bursts to life. For over fifteen centuries, master artisans have transformed the humblest of materials into breathtaking worlds of light, shadow, and auspicious folklore. From intricate floral medallions to legendary tales, every delicate curve carries a blessing and served historically as the foundational blueprint for textile arts.", "一剪，一折，一张朱红的纸就活了过来。一千五百多年来，匠人把最朴素的材料变成光影与吉祥传说。从繁复的花纹团到传奇故事，每一道细线都带着祝福，也曾是纺织图案的底稿。", 1],
    ["embroidery", "Chinese Embroidery: Painting with Silk and Needle", "中国刺绣：以针为笔，以丝为色", "Imagine painting a living masterpiece using only a needle and silk threads finer than a strand of hair. Celebrated across the world as the art of painting with a needle, Chinese embroidery captures the shimmer of feathers, the bloom of petals, and the soul of ancient landscapes in radiant color. Guided by centuries old regional techniques, every stitch is a quiet act of devotion that breathes timeless elegance into fabric.", "想象只用一根针，和比头发还细的丝线，绣出一幅会呼吸的作品。中国刺绣被称为以针作画，能绣出羽毛的光、花瓣的开，以及古老山水的神采。各地相传百年的针法里，每一针都是安静的用心，让布料有了经久的雅致。", 2],
    ["rosewood", "Yonghua Rosewood Craftsmanship: Masterpieces Built Without a Single Nail", "永华红木：不用一根铁钉的作品", "Step inside the Yonghua Art Museum in Guangzhou and witness rare, fragrant timber transformed into an enduring legacy. Representing the pinnacle of Guangzhou style hardwood furniture making, master craftsmen lock massive beams of prized rosewood together using ancient mortise and tenon joinery, achieving mathematical perfection with zero iron nails required. Enhanced by intricate hand carving and mirror smooth polishing, every piece stands as functional architecture.", "走进广州永华艺术博物馆，能看见稀有而带香气的木材变成可以留下来的作品。这是广式硬木家具的高峰：匠人用古老的榫卯把整料红木扣在一起，不需要一根铁钉。再加上细密的手工雕刻和光洁的打磨，每一件都是可以用的建筑。", 3]
  ];
  transaction(() => {
    for (const [id, title, titleZh, body, bodyZh, sortOrder] of items) insert.run({ id, title, titleZh, body, bodyZh, sortOrder });
  });
}

function seedCatalog() {
  db.exec("CREATE TABLE IF NOT EXISTS app_flags (key TEXT PRIMARY KEY, value TEXT NOT NULL)");
  const pathsSeeded = db.prepare("SELECT value FROM app_flags WHERE key = 'paths_seeded'").get();
  ensureColumn("learning_paths", "description_zh");
  ensureColumn("lessons", "summary_zh");
  ensureColumn("lessons", "body_zh");
  ensureColumn("lessons", "media_json");
  ensureColumn("guides", "summary_zh");
  ensureColumn("guides", "body_zh");
  ensureColumn("guides", "audience");
  ensureColumn("plans", "name_zh");
  ensureColumn("plans", "description_zh");
  ensureColumn("plans", "features_zh_json");
  ensureColumn("events", "summary_zh");
  ensureColumn("events", "location_zh");
  ensureColumn("users", "company_name");
  ensureColumn("users", "company_about");
  ensureColumn("learning_paths", "status");
  ensureColumn("learning_paths", "created_by");
  ensureColumn("lesson_progress", "missed_json");
  db.exec("UPDATE learning_paths SET status = 'published' WHERE status IS NULL OR status = ''");
  db.exec(`
    CREATE TABLE IF NOT EXISTS lesson_reads (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      block_index INTEGER NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, lesson_id)
    )
  `);
  const readColumns = db.prepare("PRAGMA table_info(lesson_reads)").all();
  if (!readColumns.some((item) => item.name === "block_en")) db.exec("ALTER TABLE lesson_reads ADD COLUMN block_en INTEGER");
  if (!readColumns.some((item) => item.name === "block_zh")) db.exec("ALTER TABLE lesson_reads ADD COLUMN block_zh INTEGER");
  db.exec("UPDATE lesson_reads SET block_en = block_index WHERE block_en IS NULL AND block_index > 0");
  db.exec(`
    CREATE TABLE IF NOT EXISTS mentor_members (
      mentor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      member_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY (mentor_id, member_id)
    )
  `);
  seedHeritage();

  const upsertPath = db.prepare(`
    INSERT INTO learning_paths (id, number, category, level, title, title_zh, description, description_zh, color, icon, cert_prefix, duration, sort_order)
    VALUES (@id, @number, @category, @level, @title, @titleZh, @description, @descriptionZh, @color, @icon, @certPrefix, @duration, @sortOrder)
    ON CONFLICT(id) DO UPDATE SET
      number = excluded.number, category = excluded.category, level = excluded.level,
      title = excluded.title, title_zh = excluded.title_zh, description = excluded.description,
      description_zh = excluded.description_zh, color = excluded.color, icon = excluded.icon,
      cert_prefix = excluded.cert_prefix, duration = excluded.duration, sort_order = excluded.sort_order
  `);
  const upsertLesson = db.prepare(`
    INSERT INTO lessons (id, path_id, position, title, title_zh, summary, summary_zh, body, body_zh, kind, quiz_json)
    VALUES (@id, @pathId, @position, @title, @titleZh, @summary, @summaryZh, @body, @bodyZh, @kind, @quizJson)
    ON CONFLICT(id) DO UPDATE SET
      path_id = excluded.path_id, position = excluded.position, title = excluded.title,
      title_zh = excluded.title_zh, summary = excluded.summary, summary_zh = excluded.summary_zh,
      body = excluded.body, body_zh = excluded.body_zh, kind = excluded.kind, quiz_json = excluded.quiz_json
  `);
  const upsertGuide = db.prepare(`
    INSERT INTO guides (id, tag, title, title_zh, summary, summary_zh, body, body_zh, sort_order, audience)
    VALUES (@id, @tag, @title, @titleZh, @summary, @summaryZh, @body, @bodyZh, @sortOrder, @audience)
    ON CONFLICT(id) DO UPDATE SET
      tag = excluded.tag, title = excluded.title, title_zh = excluded.title_zh,
      summary = excluded.summary, summary_zh = excluded.summary_zh,
      body = excluded.body, body_zh = excluded.body_zh, sort_order = excluded.sort_order,
      audience = excluded.audience
  `);
  const upsertPlan = db.prepare(`
    INSERT INTO plans (code, name, name_zh, description, description_zh, price_cents, currency, tier, includes_certificates, features_json, features_zh_json, sort_order)
    VALUES (@code, @name, @nameZh, @description, @descriptionZh, @priceCents, @currency, @tier, @includesCertificates, @featuresJson, @featuresZhJson, @sortOrder)
    ON CONFLICT(code) DO UPDATE SET
      name = excluded.name, name_zh = excluded.name_zh, description = excluded.description,
      description_zh = excluded.description_zh, price_cents = excluded.price_cents,
      currency = excluded.currency, tier = excluded.tier, includes_certificates = excluded.includes_certificates,
      features_json = excluded.features_json, features_zh_json = excluded.features_zh_json, sort_order = excluded.sort_order
  `);
  const upsertEvent = db.prepare(`
    INSERT INTO events (id, title, title_zh, event_date, location, location_zh, summary, summary_zh, premium_only, sort_order)
    VALUES (@id, @title, @titleZh, @eventDate, @location, @locationZh, @summary, @summaryZh, @premiumOnly, @sortOrder)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title, title_zh = excluded.title_zh, event_date = excluded.event_date,
      location = excluded.location, location_zh = excluded.location_zh, summary = excluded.summary,
      summary_zh = excluded.summary_zh, premium_only = excluded.premium_only, sort_order = excluded.sort_order
  `);

  const insertCatalogPath = (pathRow) => {
    upsertPath.run({
      id: pathRow.id,
      number: pathRow.number,
      category: pathRow.category,
      level: pathRow.level,
      title: pathRow.title,
      titleZh: pathRow.titleZh,
      description: pathRow.description,
      descriptionZh: pathZh[pathRow.id] || pathRow.description,
      color: pathRow.color,
      icon: pathRow.icon,
      certPrefix: pathRow.certPrefix,
      duration: pathRow.duration,
      sortOrder: pathRow.sortOrder
    });
    pathRow.lessons.forEach((lesson, position) => {
      upsertLesson.run({
        id: lesson.id,
        pathId: pathRow.id,
        position,
        title: lesson.title,
        titleZh: lesson.titleZh,
        summary: lesson.summary,
        summaryZh: lessonZh[lesson.id]?.summary || lesson.summary,
        body: lesson.body,
        bodyZh: lessonZh[lesson.id]?.body || lesson.body,
        kind: lesson.kind,
        quizJson: quizPayload(lesson)
      });
    });
  };

  transaction(() => {
    if (!pathsSeeded) {
    for (const pathRow of paths) insertCatalogPath(pathRow);
    db.prepare("INSERT INTO app_flags (key, value) VALUES ('paths_seeded', '1')").run();
    }
    for (const pathRow of paths) {
      const exists = db.prepare("SELECT 1 AS ok FROM learning_paths WHERE id = ?").get(pathRow.id);
      if (!exists) insertCatalogPath(pathRow);
    }
    const curriculumRevision = db.prepare("SELECT value FROM app_flags WHERE key = 'curriculum_20261130'").get();
    if (!curriculumRevision) {
      for (const id of ["AI-FOUNDATION", "DIGITAL-BIZ", "BIZ-GROWTH", "CHINA-ASEAN", "AI-CREATIVE", "DIGITAL-TRUST"]) {
        const pathRow = paths.find((item) => item.id === id);
        if (pathRow) insertCatalogPath(pathRow);
      }
      db.prepare("INSERT INTO app_flags (key, value) VALUES ('curriculum_20261130', '1')").run();
    }
    db.exec("UPDATE learning_paths SET status = 'published' WHERE id IN ('DIGITAL-TRUST', 'PRODUCT-MARKET') AND (status IS NULL OR status = '')");
    db.prepare("UPDATE learning_paths SET number = '06', sort_order = 6 WHERE id = 'SHARP-READING'").run();
    db.prepare("UPDATE learning_paths SET number = '07', sort_order = 7 WHERE id = 'DIGITAL-TRUST'").run();
    db.prepare("UPDATE learning_paths SET number = '08', sort_order = 8 WHERE id = 'PRODUCT-MARKET'").run();
    db.prepare("UPDATE learning_paths SET status = 'published' WHERE id = 'TRIP-QUIZ' AND (status IS NULL OR status = '')").run();
    const tripTitle = db.prepare("SELECT value FROM app_flags WHERE key = 'trip_title_20261221'").get();
    if (!tripTitle) {
      db.prepare("UPDATE learning_paths SET title = ?, title_zh = ? WHERE id = 'TRIP-QUIZ'").run(
        "Guangzhou Learning and Business Matching Mission",
        "广州学习与商务对接考察"
      );
      db.prepare("UPDATE certificates SET path_title = ? WHERE path_id = 'TRIP-QUIZ'").run("Guangzhou Learning and Business Matching Mission");
      db.prepare("INSERT INTO app_flags (key, value) VALUES ('trip_title_20261221', '1')").run();
    }
    for (const guide of guides) {
      upsertGuide.run({
        id: guide.id,
        tag: guide.tag,
        title: guide.title,
        titleZh: guide.titleZh,
        summary: guide.summary,
        summaryZh: guideZh[guide.id]?.summary || guide.summary,
        body: guide.body,
        bodyZh: guideZh[guide.id]?.body || guide.body,
        sortOrder: guide.sortOrder,
        audience: guide.audience || "member"
      });
    }
    for (const plan of plans) {
      upsertPlan.run({
        code: plan.code,
        name: plan.name,
        nameZh: planZh[plan.code]?.name || plan.name,
        description: plan.description,
        descriptionZh: planZh[plan.code]?.description || plan.description,
        priceCents: plan.priceCents,
        currency: plan.currency,
        tier: plan.tier,
        includesCertificates: plan.includesCertificates,
        featuresJson: JSON.stringify(plan.features),
        featuresZhJson: JSON.stringify(planZh[plan.code]?.features || plan.features),
        sortOrder: plan.sortOrder
      });
    }
    for (const event of events) {
      upsertEvent.run({
        id: event.id,
        title: event.title,
        titleZh: event.titleZh,
        eventDate: event.eventDate,
        location: event.location,
        locationZh: eventZh[event.id]?.location || event.location,
        summary: event.summary,
        summaryZh: eventZh[event.id]?.summary || event.summary,
        premiumOnly: event.premiumOnly,
        sortOrder: event.sortOrder
      });
    }

    const existingAdmin = db.prepare("SELECT id FROM users WHERE email = ?").get(DEMO_ADMIN.email);
    if (!existingAdmin) {
      db.prepare(`
        INSERT INTO users (email, password_hash, full_name, country, membership_tier, role, created_at)
        VALUES (?, ?, ?, ?, 'premium', 'admin', ?)
      `).run(
        DEMO_ADMIN.email,
        bcrypt.hashSync(DEMO_ADMIN.password, 10),
        DEMO_ADMIN.fullName,
        DEMO_ADMIN.country,
        new Date().toISOString()
      );
    }
  });
}

seedCatalog();

export function userById(id) {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id) || null;
}

export function publicQuiz(quizJson) {
  if (!quizJson) return null;
  return JSON.parse(quizJson).map(({ id, prompt, promptZh, choices, choicesZh }) => ({ id, prompt, promptZh, choices, choicesZh }));
}

export function gradeQuiz(quizJson, answers) {
  const quiz = JSON.parse(quizJson);
  const missed = [];
  let correct = 0;
  for (const question of quiz) {
    if (Number(answers?.[question.id]) === question.answer) correct += 1;
    else missed.push(question.id);
  }
  const score = quiz.length ? Math.round((correct / quiz.length) * 100) : 0;
  return { score, passed: score >= 60, correct, total: quiz.length, missed };
}

export function pathProgress(userId, pathId) {
  const totals = db.prepare("SELECT COUNT(*) AS total FROM lessons WHERE path_id = ?").get(pathId);
  const done = db.prepare(`
    SELECT COUNT(*) AS completed
    FROM lesson_progress progress
    JOIN lessons ON lessons.id = progress.lesson_id
    WHERE progress.user_id = ? AND lessons.path_id = ?
  `).get(userId, pathId);
  return { completed: done.completed, total: totals.total };
}

export function activeCertificate(userId, { pathId, lessonId, certType }) {
  if (certType === "path") {
    return db.prepare(`
      SELECT * FROM certificates
      WHERE user_id = ? AND path_id = ? AND cert_type = 'path' AND revoked_at IS NULL
    `).get(userId, pathId) || null;
  }
  return db.prepare(`
    SELECT * FROM certificates
    WHERE user_id = ? AND lesson_id = ? AND cert_type = 'lesson' AND revoked_at IS NULL
  `).get(userId, lessonId) || null;
}

export function isCountry(value) {
  return COUNTRIES.includes(value);
}
