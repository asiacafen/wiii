import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HttpError } from "./errors.js";

const uploadDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "uploads");
mkdirSync(uploadDir, { recursive: true });

const FILE_NAME = /^[a-f0-9]{32}\.(jpg|png|gif|webp|mp4|webm)$/;
const IMAGE_LIMIT = 12 * 1024 * 1024;
const VIDEO_LIMIT = 80 * 1024 * 1024;

const TYPES = {
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm"
};

function sniff(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { kind: "image", ext: "jpg" };
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return { kind: "image", ext: "png" };
  const head = buffer.subarray(0, 6).toString("ascii");
  if (head === "GIF87a" || head === "GIF89a") return { kind: "image", ext: "gif" };
  if (buffer.length >= 12 && buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") return { kind: "image", ext: "webp" };
  if (buffer.length >= 12 && buffer.subarray(4, 8).toString("ascii") === "ftyp") return { kind: "video", ext: "mp4" };
  if (buffer.length >= 4 && buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) return { kind: "video", ext: "webm" };
  return null;
}

export function saveUpload(buffer, originalName) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw new HttpError(400, "Choose a file.");
  const kind = sniff(buffer);
  if (!kind) throw new HttpError(400, "Use a photo (JPG, PNG, WEBP, GIF) or a video (MP4, WEBM).");
  if (kind.kind === "image" && buffer.length > IMAGE_LIMIT) throw new HttpError(400, "That photo is too large.");
  if (kind.kind === "video" && buffer.length > VIDEO_LIMIT) throw new HttpError(400, "That file is too large.");
  const filename = `${randomBytes(16).toString("hex")}.${kind.ext}`;
  writeFileSync(path.join(uploadDir, filename), buffer);
  const name = String(originalName || "").replace(/[\r\n"]/g, "").split(/[/\\]/).pop().slice(0, 120);
  return { url: `/media/${filename}`, kind: kind.kind, name: name || filename };
}

export function mediaPath(filename) {
  if (!FILE_NAME.test(filename)) return null;
  const file = path.join(uploadDir, filename);
  if (!existsSync(file)) return null;
  return file;
}

export function mediaType(filename) {
  return TYPES[filename.split(".").pop()] || "application/octet-stream";
}

export function readStoredMedia(value) {
  let list = value;
  if (typeof value === "string") {
    try { list = JSON.parse(value || "[]"); } catch { list = []; }
  }
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const items = [];
  for (const item of list) {
    if (items.length >= 12) break;
    const url = String(item?.url || "");
    const filename = url.startsWith("/media/") ? url.slice("/media/".length) : "";
    if (!FILE_NAME.test(filename) || seen.has(filename) || !existsSync(path.join(uploadDir, filename))) continue;
    seen.add(filename);
    const ext = filename.split(".").pop();
    const name = String(item?.name || filename).replace(/[\r\n"]/g, "").slice(0, 120);
    items.push({ url: `/media/${filename}`, kind: ext === "mp4" || ext === "webm" ? "video" : "image", name });
  }
  return items;
}

export function releaseFiles(names) {
  for (const filename of names) {
    if (!FILE_NAME.test(filename)) continue;
    try { unlinkSync(path.join(uploadDir, filename)); } catch { /* already gone */ }
  }
}

export function filenamesIn(media) {
  return readStoredMedia(media).map((item) => item.url.slice("/media/".length));
}
