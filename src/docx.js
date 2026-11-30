import JSZip from "jszip";

const IMAGE_LIMIT = 12 * 1024 * 1024;
const VIDEO_LIMIT = 80 * 1024 * 1024;

function sniff(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { kind: "image", ext: "jpg", type: "image/jpeg" };
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return { kind: "image", ext: "png", type: "image/png" };
  const head = String.fromCharCode(...bytes.slice(0, 6));
  if (head === "GIF87a" || head === "GIF89a") return { kind: "image", ext: "gif", type: "image/gif" };
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return { kind: "image", ext: "webp", type: "image/webp" };
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(4, 8)) === "ftyp") return { kind: "video", ext: "mp4", type: "video/mp4" };
  if (bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return { kind: "video", ext: "webm", type: "video/webm" };
  return null;
}

function escapeText(value) {
  return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function attr(element, local) {
  if (!element) return "";
  for (const attribute of element.attributes || []) {
    if (attribute.localName === local || attribute.name === local || attribute.name.endsWith(`:${local}`)) return attribute.value;
  }
  return "";
}

function descendants(element, local) {
  return [...element.getElementsByTagName("*")].filter((node) => node.localName === local);
}

function headingLevel(paragraph) {
  const style = attr(descendants(paragraph, "pStyle")[0], "val").toLowerCase().replace(/\s/g, "");
  if (style === "title" || style === "heading1") return 2;
  if (style === "heading2" || style === "heading3") return 3;
  return 0;
}

function pieceHtml(run) {
  const blip = descendants(run, "blip")[0];
  const rid = attr(blip, "embed");
  if (rid) return { html: "", rid };
  const props = descendants(run, "rPr")[0];
  const bold = props && descendants(props, "b").length > 0 && attr(descendants(props, "b")[0], "val") !== "0";
  const italic = props && descendants(props, "i").length > 0 && attr(descendants(props, "i")[0], "val") !== "0";
  let text = "";
  for (const node of run.childNodes) {
    if (node.nodeType !== 1) continue;
    if (node.localName === "t") text += node.textContent;
    else if (node.localName === "tab") text += " ";
    else if (node.localName === "br" || node.localName === "cr") text += "\n";
  }
  if (!text) return { html: "" };
  let html = escapeText(text).replace(/\n/g, "<br>");
  if (italic) html = `<em>${html}</em>`;
  if (bold) html = `<strong>${html}</strong>`;
  return { html };
}

function paragraphPieces(paragraph) {
  const pieces = [];
  const walk = (node) => {
    for (const child of node.children || []) {
      if (child.localName === "r") pieces.push(pieceHtml(child));
      else if (child.localName === "hyperlink" || child.localName === "ins" || child.localName === "smartTag") walk(child);
    }
  };
  walk(paragraph);
  return pieces;
}

function blocksFromBody(body) {
  const blocks = [];
  let list = null;
  const closeList = () => {
    if (!list) return;
    blocks.push(`<ul>${list.map((item) => `<li>${item}</li>`).join("")}</ul>`);
    list = null;
  };
  for (const child of body.children || []) {
    if (child.localName !== "p" && child.localName !== "tbl") continue;
    if (child.localName === "tbl") {
      closeList();
      const rows = descendants(child, "tr").map((row) => descendants(row, "tc").map((cell) => {
        return descendants(cell, "p").map((paragraph) => paragraphPieces(paragraph).map((piece) => piece.html).join("")).filter(Boolean).join(" ");
      }).filter(Boolean).join(" · "));
      if (rows.length) blocks.push(rows.map((row) => `<p>${row}</p>`).join(""));
      continue;
    }
    const pieces = paragraphPieces(child);
    const html = pieces.map((piece) => piece.html).join("");
    const rids = pieces.map((piece) => piece.rid).filter(Boolean);
    const listed = descendants(child, "numPr").length > 0;
    const level = headingLevel(child);
    const media = rids.map((rid) => `<img data-docx="${rid}" alt="">`).join("");
    if (listed && html) {
      if (!list) list = [];
      list.push(html);
      if (media) {
        closeList();
        blocks.push(media);
      }
      continue;
    }
    closeList();
    if (level === 2) blocks.push(`<h2>${html || "Section"}</h2>${media}`);
    else if (level === 3) blocks.push(`<h3>${html || "Section"}</h3>${media}`);
    else if (html || media) blocks.push(`${html ? `<p>${html}</p>` : ""}${media}`);
  }
  closeList();
  return blocks;
}

function splitParts(blocks) {
  const parts = [];
  let current = { title: "", html: [] };
  const push = () => {
    const html = current.html.join("");
    if (html.trim()) parts.push({ title: current.title, html });
  };
  for (const block of blocks) {
    const heading = /^<h2>([\s\S]*?)<\/h2>/.exec(block);
    if (heading && (current.html.length || parts.length)) {
      push();
      current = { title: heading[1].replace(/<[^>]+>/g, ""), html: [block] };
    } else {
      if (heading && !current.title) current.title = heading[1].replace(/<[^>]+>/g, "");
      current.html.push(block);
    }
  }
  push();
  return parts.length ? parts : [{ title: "", html: "" }];
}

async function mediaFiles(zip, relsXml) {
  const files = {};
  if (!relsXml) return files;
  const rels = new DOMParser().parseFromString(relsXml, "application/xml");
  for (const rel of rels.getElementsByTagName("*")) {
    if (rel.localName !== "Relationship") continue;
    const id = rel.getAttribute("Id");
    const target = rel.getAttribute("Target") || "";
    if (!id || !target) continue;
    const path = target.startsWith("/") ? target.slice(1) : `word/${target.replace(/^\.\//, "")}`;
    const entry = zip.file(path) || zip.file(target.replace(/^\//, ""));
    if (!entry) continue;
    const bytes = new Uint8Array(await entry.async("uint8array"));
    const kind = sniff(bytes);
    files[id] = { name: target.split("/").pop() || id, bytes, kind };
  }
  return files;
}

export async function readDocx(file) {
  const name = String(file?.name || "").toLowerCase();
  if (!name.endsWith(".docx")) {
    const error = new Error("Use a Word .docx file.");
    error.code = "docx-type";
    throw error;
  }
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const documentXml = await zip.file("word/document.xml")?.async("string");
  if (!documentXml) {
    const error = new Error("Use a Word .docx file.");
    error.code = "docx-type";
    throw error;
  }
  const relsXml = await zip.file("word/_rels/document.xml.rels")?.async("string");
  const files = await mediaFiles(zip, relsXml);
  const skipped = { images: 0, videos: 0 };
  const usable = {};
  for (const [id, item] of Object.entries(files)) {
    if (!item.kind) {
      if (/\.(mp4|webm|mov|avi|wmv)$/i.test(item.name)) skipped.videos += 1;
      else skipped.images += 1;
      continue;
    }
    const limit = item.kind.kind === "video" ? VIDEO_LIMIT : IMAGE_LIMIT;
    if (item.bytes.length > limit) {
      if (item.kind.kind === "video") skipped.videos += 1;
      else skipped.images += 1;
      continue;
    }
    usable[id] = item;
  }
  const xml = new DOMParser().parseFromString(documentXml, "application/xml");
  const body = [...xml.getElementsByTagName("*")].find((node) => node.localName === "body");
  const parts = splitParts(blocksFromBody(body || xml.documentElement)).map((part, index) => ({
    title: part.title.replace(/\s+/g, " ").trim() || `Part ${index + 1}`,
    html: part.html,
    media: [...part.html.matchAll(/data-docx="([^"]+)"/g)].map((match) => match[1]).filter((id, index, all) => usable[id] && all.indexOf(id) === index).map((id) => ({ id, ...usable[id] }))
  }));
  return { parts, skipped };
}
