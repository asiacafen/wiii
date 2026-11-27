const ALLOWED = new Set(["p", "br", "h2", "h3", "strong", "em", "b", "i", "ul", "ol", "li", "img", "video", "div"]);
const MEDIA = /^\/media\/[a-f0-9]{32}\.(?:jpg|png|gif|webp|mp4|webm)$/;

export function sanitizeLessonHtml(input) {
  const source = String(input ?? "").slice(0, 80000).replace(/<!--[\s\S]*?-->/g, "");
  return source.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (full, tag, attrs) => {
    const name = tag.toLowerCase();
    if (!ALLOWED.has(name)) return "";
    if (name === "br") return "<br>";
    if (full.startsWith("</")) return `</${name}>`;
    if (name === "img" || name === "video") {
      const found = /\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(` ${attrs}`);
      const url = found?.[1] || found?.[2] || "";
      if (!MEDIA.test(url)) return "";
      if (name === "img") return `<img src="${url}" alt="">`;
      return `<video src="${url}" controls playsinline></video>`;
    }
    return `<${name}>`;
  }).trim();
}

export function cleanLessonBody(value) {
  const raw = String(value ?? "").slice(0, 80000).trim();
  if (!/<\/?[a-z]/i.test(raw)) return raw;
  return sanitizeLessonHtml(raw);
}

export function mediaRefsIn(html) {
  return [...String(html || "").matchAll(/\/media\/([a-f0-9]{32}\.(?:jpg|png|gif|webp|mp4|webm))/g)]
    .map((match) => ({ url: `/media/${match[1]}`, name: match[1] }));
}
