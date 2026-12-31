import { randomInt } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";
import PDFDocument from "pdfkit";
import { SIGNATORY } from "./catalog.js";
import {
  activeCertificate,
  canCertifyPath,
  db,
  pathProgress,
  transaction
} from "./db.js";
import { HttpError } from "./errors.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PARTNERS = [
  { src: "/partners/apr.jpg", name: "APR Electronic Services" },
  { src: "/partners/lingnan-seal.png", name: "岭南工匠学院 Lingnan Artisan Polytechnic" }
];

const FONT_CANDIDATES = [
  process.env.CERTIFICATE_FONT,
  "C:\\Windows\\Fonts\\Deng.ttf",
  "C:\\Windows\\Fonts\\simhei.ttf"
].filter(Boolean);

function fontPath() {
  return FONT_CANDIDATES.find((candidate) => fs.existsSync(candidate)) || null;
}

export function verificationUrl(number) {
  const origin = (process.env.PUBLIC_ORIGIN || "https://cafen.asia").replace(/\/$/, "");
  return `${origin}/?certificate=${encodeURIComponent(number)}`;
}

function nextNumber(prefix, year) {
  const taken = db.prepare("SELECT 1 AS ok FROM certificates WHERE certificate_number = ?");
  for (let attempt = 0; attempt < 20; attempt++) {
    const number = `CAFEN-${year}-${prefix}-${String(randomInt(0, 1000000)).padStart(6, "0")}`;
    if (!taken.get(number)) return number;
  }
  throw new HttpError(500, "Could not allocate a certificate number.");
}

function localizedTitles(row) {
  const path = row.path_id ? db.prepare("SELECT title_zh FROM learning_paths WHERE id = ?").get(row.path_id) : null;
  const lesson = row.lesson_id ? db.prepare("SELECT title_zh FROM lessons WHERE id = ?").get(row.lesson_id) : null;
  return { pathTitleZh: path?.title_zh || null, lessonTitleZh: lesson?.title_zh || null };
}

function present(row, qrDataUrl) {
  return {
    number: row.certificate_number,
    certType: row.cert_type,
    holderName: row.holder_name,
    pathTitle: row.path_title,
    lessonTitle: row.lesson_title,
    ...localizedTitles(row),
    issuedAt: row.issued_at,
    revokedAt: row.revoked_at,
    revokeReason: row.revoke_reason,
    signatory: row.signatory,
    status: row.revoked_at ? "revoked" : "valid",
    verifyUrl: verificationUrl(row.certificate_number),
    qrDataUrl: qrDataUrl || null,
    partners: PARTNERS,
    sample: row.path_id === "TRIP-QUIZ",
    trip: row.path_id === "TRIP-QUIZ"
  };
}

async function withQr(row) {
  const qrDataUrl = await QRCode.toDataURL(verificationUrl(row.certificate_number), { margin: 1, width: 280 });
  return present(row, qrDataUrl);
}

function assertEligible(user, certType, pathRow, lesson) {
  if (!canCertifyPath(user, pathRow.id)) {
    throw new HttpError(403, "Certificates are included with Premium membership or with the purchase of this path.");
  }
  if (certType === "lesson") {
    const done = db.prepare("SELECT 1 AS ok FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").get(user.id, lesson.id);
    if (!done) throw new HttpError(403, "Finish this lesson before requesting its certificate.");
    return;
  }
  const progress = pathProgress(user.id, pathRow.id);
  if (progress.completed < progress.total) {
    throw new HttpError(403, "Complete every lesson and pass the assessment before requesting the path certificate.");
  }
}

function isUnique(error) {
  return error?.errcode === 19 || /UNIQUE constraint failed/i.test(error?.message || "");
}

export async function issueCertificate({ user, certType, pathId, lessonId }) {
  let created;
  try {
    created = transaction(() => {
    const lesson = certType === "lesson"
      ? db.prepare("SELECT * FROM lessons WHERE id = ?").get(lessonId)
      : null;
    const resolvedPathId = certType === "lesson" ? lesson?.path_id : pathId;
    const pathRow = db.prepare("SELECT * FROM learning_paths WHERE id = ?").get(resolvedPathId);
    if (!pathRow || (certType === "lesson" && !lesson)) throw new HttpError(404, "That learning record was not found.");
    if (pathRow.status === "draft") throw new HttpError(403, "This course is not published yet.");
    if (certType !== "path" && certType !== "lesson") throw new HttpError(400, "Choose a lesson or a learning path certificate.");

    const existing = activeCertificate(user.id, { pathId: pathRow.id, lessonId: lesson?.id, certType });
    if (existing) return { row: existing, alreadyIssued: true };

    assertEligible(user, certType, pathRow, lesson);
    const issuedAt = new Date().toISOString();
    const year = new Date(issuedAt).getFullYear();
    const number = nextNumber(pathRow.cert_prefix, year);
    db.prepare(`
      INSERT INTO certificates (
        certificate_number, user_id, path_id, lesson_id, cert_type, holder_name,
        path_title, lesson_title, issued_at, signatory
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      number,
      user.id,
      pathRow.id,
      lesson?.id || null,
      certType,
      user.full_name,
      pathRow.title,
      lesson?.title || null,
      issuedAt,
      SIGNATORY
    );
    const row = db.prepare("SELECT * FROM certificates WHERE certificate_number = ?").get(number);
    return { row, alreadyIssued: false };
    });
  } catch (error) {
    if (!isUnique(error)) throw error;
    const lesson = certType === "lesson" ? db.prepare("SELECT * FROM lessons WHERE id = ?").get(lessonId) : null;
    const resolvedPathId = certType === "lesson" ? lesson?.path_id : pathId;
    const existing = activeCertificate(user.id, {
      pathId: resolvedPathId,
      lessonId: lesson?.id,
      certType
    });
    if (!existing) throw error;
    created = { row: existing, alreadyIssued: true };
  }
  return { certificate: await withQr(created.row), alreadyIssued: created.alreadyIssued };
}

export async function certificateForOwner(user, number) {
  const row = db.prepare("SELECT * FROM certificates WHERE certificate_number = ?").get(number);
  if (!row) throw new HttpError(404, "Certificate not found.");
  if (row.user_id !== user.id && user.role !== "admin") throw new HttpError(403, "You can only open your own certificate.");
  return withQr(row);
}

export function verifyCertificate(number) {
  const row = db.prepare("SELECT * FROM certificates WHERE certificate_number = ?").get(number);
  if (!row) return { status: "not_found", valid: false, number };
  return {
    status: row.revoked_at ? "revoked" : "valid",
    valid: !row.revoked_at,
    trip: row.path_id === "TRIP-QUIZ",
    number: row.certificate_number,
    certType: row.cert_type,
    holderName: row.holder_name,
    pathTitle: row.path_title,
    lessonTitle: row.lesson_title,
    ...localizedTitles(row),
    issuedAt: row.issued_at,
    revokedAt: row.revoked_at,
    signatory: row.signatory
  };
}

export function listCertificates(userId) {
  return db.prepare(`
    SELECT * FROM certificates WHERE user_id = ? ORDER BY issued_at DESC
  `).all(userId).map((row) => present(row));
}

export function searchCertificates(query) {
  const like = `%${query.trim()}%`;
  return db.prepare(`
    SELECT certificates.*, users.email, users.country
    FROM certificates
    JOIN users ON users.id = certificates.user_id
    WHERE certificate_number LIKE ? OR holder_name LIKE ? OR users.email LIKE ? OR path_title LIKE ?
    ORDER BY certificates.id DESC
    LIMIT 100
  `).all(like, like, like, like).map((row) => ({
    ...present(row),
    email: row.email,
    country: row.country
  }));
}

export function revokeCertificate(number, reason) {
  const clean = reason.trim();
  if (clean.length < 3) throw new HttpError(400, "Add a short reason for the revocation.");
  const row = db.prepare("SELECT * FROM certificates WHERE certificate_number = ?").get(number);
  if (!row) throw new HttpError(404, "Certificate not found.");
  if (row.revoked_at) throw new HttpError(400, "That certificate is already revoked.");
  const revokedAt = new Date().toISOString();
  db.prepare("UPDATE certificates SET revoked_at = ?, revoke_reason = ? WHERE id = ?").run(revokedAt, clean, row.id);
  return present(db.prepare("SELECT * FROM certificates WHERE id = ?").get(row.id));
}

export function restoreCertificate(number) {
  const row = db.prepare("SELECT * FROM certificates WHERE certificate_number = ?").get(number);
  if (!row) throw new HttpError(404, "Certificate not found.");
  if (!row.revoked_at) throw new HttpError(400, "That certificate is already active.");
  const clash = activeCertificate(row.user_id, { pathId: row.path_id, lessonId: row.lesson_id, certType: row.cert_type });
  if (clash) throw new HttpError(409, "This member already has an active certificate for the same record.");
  db.prepare("UPDATE certificates SET revoked_at = NULL, revoke_reason = NULL WHERE id = ?").run(row.id);
  return present(db.prepare("SELECT * FROM certificates WHERE id = ?").get(row.id));
}

function formatDate(iso, lang) {
  return new Date(iso).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

const SERIF = "C:\\Windows\\Fonts\\georgia.ttf";
const SERIF_ITALIC = "C:\\Windows\\Fonts\\georgiai.ttf";
const SERIF_BOLD = "C:\\Windows\\Fonts\\georgiab.ttf";

function fontFile(text, style) {
  if (/[^\u0000-\u00ff]/.test(text)) return fontPath() || "Helvetica";
  if (style === "italic" && fs.existsSync(SERIF_ITALIC)) return SERIF_ITALIC;
  if (style === "bold" && fs.existsSync(SERIF_BOLD)) return SERIF_BOLD;
  if (fs.existsSync(SERIF)) return SERIF;
  if (style === "italic") return "Times-Italic";
  if (style === "bold") return "Times-Bold";
  return "Times-Roman";
}

function applyFont(doc, text, size, style) {
  doc.font(fontFile(text, style)).fontSize(size);
}

function drawCenter(doc, text, y, { size, color, style = "regular", characterSpacing = 0, width, frameX = 0, frameWidth }) {
  applyFont(doc, text, size, style);
  doc.fillColor(color);
  const span = frameWidth || doc.page.width;
  const box = width || span - 96;
  const x = frameX + (span - box) / 2;
  doc.text(text, x, y, { width: box, align: "center", characterSpacing, lineBreak: true });
  return y + doc.heightOfString(text, { width: box, characterSpacing });
}

function drawTitle(doc, lead, emphasis, y, size, frame = {}) {
  const frameX = frame.x || 0;
  const frameWidth = frame.width || doc.page.width;
  const leadFont = fontFile(lead, "regular");
  const emphasisFont = fontFile(emphasis, /[^\u0000-\u00ff]/.test(emphasis) ? "regular" : "italic");
  doc.font(leadFont).fontSize(size);
  const leadWidth = doc.widthOfString(lead);
  doc.font(emphasisFont).fontSize(size);
  const emphasisWidth = doc.widthOfString(emphasis);
  const gap = 8;
  let x = frameX + (frameWidth - leadWidth - gap - emphasisWidth) / 2;
  doc.font(leadFont).fontSize(size).fillColor("#102544").text(lead, x, y, { lineBreak: false });
  doc.font(emphasisFont).fontSize(size).fillColor("#9f2028").text(emphasis, x + leadWidth + gap, y, { lineBreak: false });
  return y + size + 6;
}

function certificateCopy(row, lang) {
  const zh = lang === "zh";
  const pathCert = row.cert_type === "path";
  const trip = row.path_id === "TRIP-QUIZ";
  const localized = localizedTitles(row);
  return {
    lead: trip ? (zh ? "参与" : "Certificate of") : pathCert ? (zh ? "学习路径" : "Learning Path") : (zh ? "课程" : "Lesson"),
    emphasis: trip ? (zh ? "证书" : "Participation") : zh ? "证书" : "Certificate",
    presented: zh ? "兹证明" : "This is to certify that",
    completed: trip
      ? (zh ? "已完成广州考察行程" : "has completed the Guangzhou trip")
      : pathCert
      ? (zh ? "已完成学习路径" : "has completed the learning path")
      : (zh ? "已完成课程" : "has completed the lesson"),
    subject: pathCert
      ? (zh ? localized.pathTitleZh || row.path_title : row.path_title)
      : (zh ? localized.lessonTitleZh || row.lesson_title : row.lesson_title),
    pathTitle: zh ? localized.pathTitleZh || row.path_title : row.path_title,
    scan: row.revoked_at ? (zh ? "已撤销" : "Revoked") : (zh ? "扫码核验" : "Scan the code to verify"),
    signatory: zh && row.signatory === SIGNATORY ? "CAFEN 学院课程总监" : row.signatory
  };
}

export async function certificatePdf(user, number, lang = "en") {
  const row = db.prepare("SELECT * FROM certificates WHERE certificate_number = ?").get(number);
  if (!row) throw new HttpError(404, "Certificate not found.");
  if (row.user_id !== user.id && user.role !== "admin") throw new HttpError(403, "You can only download your own certificate.");
  return buildCertificatePdf(row, lang);
}

async function buildCertificatePdf(row, lang = "en") {
  const language = lang === "zh" ? "zh" : "en";
  const copy = certificateCopy(row, language);
  const qr = await QRCode.toBuffer(verificationUrl(row.certificate_number), { margin: 1, width: 280 });
  const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 0 });
  const chunks = [];
  const done = new Promise((resolve, reject) => {
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const width = doc.page.width;
  const height = doc.page.height;
  const artX = 0;
  const contentWidth = width * 0.7;
  const frame = { frameX: artX, frameWidth: width };
  const background = path.join(root, "public", "certificate-bg.jpg");
  if (fs.existsSync(background)) {
    doc.image(background, 0, 0, { width, height });
  } else {
    doc.rect(0, 0, width, height).fill("#ffffff");
    doc.rect(16, 16, width - 32, height - 32).lineWidth(2).strokeColor("#b18a43").stroke();
  }

  const logo = path.join(root, "public", "cafen-logo.png");
  const logoRadius = width * 0.0668;
  const logoCenterX = artX + width / 2;
  const logoCenterY = height * 0.292;
  if (fs.existsSync(logo)) {
    doc.save();
    doc.circle(logoCenterX, logoCenterY, logoRadius).clip();
    doc.image(logo, logoCenterX - logoRadius, logoCenterY - logoRadius, { width: logoRadius * 2, height: logoRadius * 2 });
    doc.restore();
  }

  let y = drawCenter(doc, "CHINA–ASEAN FEMALE ENTREPRENEURS NETWORK", logoCenterY + logoRadius + 8, {
    size: 8,
    color: "#6e7884",
    characterSpacing: 1.1,
    width: contentWidth,
    ...frame
  });
  y = drawTitle(doc, copy.lead, copy.emphasis, y + 6, 24, { x: artX, width });
  y = drawCenter(doc, copy.presented, y + 2, { size: 11, color: "#858d96", style: "italic", width: contentWidth, ...frame });

  const holderName = row.holder_name || "";
  const nameMeasure = holderName || "Participant Name";
  applyFont(doc, nameMeasure, 20, "italic");
  const nameWidth = Math.min(contentWidth - 20, doc.widthOfString(nameMeasure));
  if (holderName) {
    y = drawCenter(doc, holderName, y + 6, { size: 20, color: "#b18a43", style: "italic", width: contentWidth, ...frame });
  } else {
    y += 6 + doc.heightOfString(nameMeasure, { width: contentWidth });
  }
  const lineWidth = Math.min(contentWidth - 80, nameWidth + 70);
  doc.moveTo(artX + (width - lineWidth) / 2, y + 4).lineTo(artX + (width + lineWidth) / 2, y + 4).lineWidth(1).strokeColor("#d9c79d").stroke();

  y = drawCenter(doc, copy.completed, y + 10, { size: 10, color: "#7b8590", width: contentWidth, ...frame });
  y = drawCenter(doc, copy.subject, y + 4, { size: 14, color: "#102544", style: "bold", width: contentWidth, ...frame });
  if (row.cert_type === "lesson") {
    drawCenter(doc, copy.pathTitle, y + 3, { size: 10, color: "#7b8590", width: contentWidth, ...frame });
  }

  const qrSize = width * 0.077;
  const qrX = artX + (width - qrSize) / 2;
  const qrY = height * 0.68;
  doc.image(qr, qrX, qrY, { width: qrSize, height: qrSize });

  const side = artX + width * 0.11;
  const columnWidth = qrX - side - 16;
  const date = formatDate(row.issued_at, language);
  const textTop = qrY + 8;
  applyFont(doc, copy.signatory, 8, "regular");
  doc.fillColor("#102544").text(copy.signatory, side, textTop, { width: columnWidth, align: "left" });
  applyFont(doc, date, 7, "regular");
  doc.fillColor("#858d96").text(date, side, textTop + 12, { width: columnWidth, align: "left" });

  const rightX = qrX + qrSize + 16;
  const baseMarks = PARTNERS
    .map((partner) => path.join(root, "public", partner.src.replace(/^\//, "")))
    .filter((file) => fs.existsSync(file));
  const extraMarks = (row.sample_seals || []).filter((file) => fs.existsSync(file));
  const mark = 46;
  const gap = 4;
  const lines = language === "zh" ? ["联合", "认证"] : ["Co-Certified", "by"];
  const boxesFor = (files) => files.map((file) => {
    const image = doc.openImage(file);
    return { image, boxWidth: image.width / image.height * mark };
  });
  const drawSeals = (boxes, markY, withLabel) => {
    applyFont(doc, lines[0], 8, "regular");
    const labelWidth = withLabel ? Math.max(...lines.map((line) => doc.widthOfString(line))) : 0;
    const rowWidth = (withLabel ? labelWidth + 8 : 0) + boxes.reduce((sum, box) => sum + box.boxWidth, 0) + Math.max(0, boxes.length - 1) * gap;
    let markX = rightX + columnWidth - rowWidth;
    if (withLabel) {
      const lineHeight = 10;
      const labelY = markY + (mark - lines.length * lineHeight) / 2;
      doc.fillColor("#6e7884");
      lines.forEach((line, index) => {
        doc.text(line, markX, labelY + index * lineHeight, { lineBreak: false, width: labelWidth, align: "right" });
      });
      markX += labelWidth + 8;
    }
    for (const box of boxes) {
      doc.image(box.image, markX, markY, { width: box.boxWidth, height: mark });
      if (row.path_id === "TRIP-QUIZ") {
        doc.save();
        doc.fillOpacity(0.5);
        const centerX = markX + box.boxWidth / 2;
        const centerY = markY + mark / 2;
        doc.rotate(-16, { origin: [centerX, centerY] });
        doc.font("Times-Bold").fontSize(7).fillColor("#9f2028");
        const sampleWidth = doc.widthOfString("SAMPLE");
        doc.text("SAMPLE", centerX - sampleWidth / 2, centerY - 3.5, { lineBreak: false });
        doc.restore();
      }
      markX += box.boxWidth + gap;
    }
  };
  let numberY = textTop;
  if (extraMarks.length) {
    const upperY = 372;
    const lowerY = upperY + mark + 4;
    drawSeals(boxesFor([...baseMarks, ...extraMarks.slice(0, 2)]), upperY, true);
    if (extraMarks.length > 2) drawSeals(boxesFor(extraMarks.slice(2)), lowerY, false);
    numberY = lowerY + mark + 8;
  } else if (baseMarks.length) {
    drawSeals(boxesFor(baseMarks), textTop - mark - 3, true);
  }
  applyFont(doc, row.certificate_number, 8, "regular");
  doc.fillColor("#102544").text(row.certificate_number, rightX, numberY, { width: columnWidth, align: "right" });
  if (!row.omit_scan && copy.scan) {
    applyFont(doc, copy.scan, 7, "regular");
    doc.fillColor("#858d96").text(copy.scan, rightX, textTop + 12, { width: columnWidth, align: "right" });
  }

  if (row.revoked_at) {
    doc.save();
    doc.fillOpacity(0.16);
    doc.rotate(-18, { origin: [artX + width / 2, height / 2] });
    applyFont(doc, language === "zh" ? "已撤销" : "REVOKED", 54, "bold");
    doc.fillColor("#9f2028").text(language === "zh" ? "已撤销" : "REVOKED", artX + 40, height / 2 - 20, { width: width - 80, align: "center" });
    doc.restore();
  }

  const sheet = path.join(root, "public", "certificate-sheet.jpg");
  if (fs.existsSync(sheet)) {
    doc.addPage({ size: "A4", layout: "landscape", margin: 0 });
    doc.image(sheet, 0, 0, { width: doc.page.width, height: doc.page.height });
  }

  doc.end();
  return { filename: `${row.certificate_number}.pdf`, buffer: await done };
}
