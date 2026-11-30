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

export function lessonIsHtml(value) {
  return /<\/?[a-z]/i.test(String(value || ""));
}

export function sanitizePastedHtml(input) {
  const doc = new DOMParser().parseFromString(String(input || ""), "text/html");
  const walk = (node) => {
    if (node.nodeType === 3) return node.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (node.nodeType !== 1) return "";
    const name = node.tagName.toLowerCase();
    if (name === "script" || name === "style") return "";
    if (name === "br") return "<br>";
    const inner = [...node.childNodes].map(walk).join("");
    if (name === "strong" || name === "b") return inner ? `<strong>${inner}</strong>` : "";
    if (name === "em" || name === "i") return inner ? `<em>${inner}</em>` : "";
    if (name === "h1" || name === "h2") return inner.trim() ? `<h2>${inner}</h2>` : "";
    if (name === "h3" || name === "h4" || name === "h5" || name === "h6") return inner.trim() ? `<h3>${inner}</h3>` : "";
    if (name === "li") return inner.trim() ? `<li>${inner}</li>` : "";
    if (name === "ul" || name === "ol") return inner.includes("<li>") ? `<ul>${inner}</ul>` : "";
    if (name === "p" || name === "div") return inner.trim() ? `<p>${inner}</p>` : "";
    return inner;
  };
  return sanitizeLessonHtml(walk(doc.body));
}
