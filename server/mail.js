import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CONTACT_EMAIL = "dannyngtw@gmail.com";

function credentials() {
  const envUser = String(process.env.SMTP_USER || "").trim();
  const envPass = String(process.env.SMTP_PASS || "").trim();
  if (envUser && envPass) return { user: envUser, pass: envPass };
  const file = path.join(root, "data", "mail.json");
  if (!fs.existsSync(file)) return null;
  const saved = JSON.parse(fs.readFileSync(file, "utf8"));
  const user = String(saved.user || "").trim();
  const pass = String(saved.pass || "").trim();
  if (!user || !pass) return null;
  return { user, pass };
}

export async function sendContactMail(message) {
  const auth = credentials();
  if (!auth) throw new Error("Mail is not configured.");
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth
  });
  await transport.sendMail({
    from: `CAFEN <${auth.user}>`,
    to: CONTACT_EMAIL,
    replyTo: message.email,
    subject: `CAFEN message from ${message.name}`,
    text: [
      `Name: ${message.name}`,
      `Email: ${message.email}`,
      `Organisation: ${message.organisation || ""}`,
      `Country: ${message.country}`,
      "",
      message.body
    ].join("\n")
  });
}
