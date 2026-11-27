import { randomBytes } from "node:crypto";
import { canCertifyPath, db, tierRank, transaction } from "./db.js";
import { HttpError } from "./errors.js";

const GATEWAY = "sandbox";

function presentPayment(row, plan) {
  return {
    id: row.id,
    planCode: row.plan_code,
    planName: plan?.name || row.plan_code,
    planNameZh: plan?.name_zh || null,
    pathId: row.path_id,
    amountCents: row.amount_cents,
    currency: row.currency,
    status: row.status,
    gateway: row.gateway,
    createdAt: row.created_at,
    paidAt: row.paid_at
  };
}

function applyPaid(payment) {
  const plan = db.prepare("SELECT * FROM plans WHERE code = ?").get(payment.plan_code);
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(payment.user_id);
  if (plan.tier && tierRank(plan.tier) > tierRank(user.membership_tier)) {
    db.prepare("UPDATE users SET membership_tier = ? WHERE id = ?").run(plan.tier, user.id);
  }
  if (payment.path_id) {
    db.prepare(`
      INSERT INTO path_entitlements (user_id, path_id, source, created_at)
      VALUES (?, ?, 'purchase', ?)
      ON CONFLICT(user_id, path_id) DO UPDATE SET source = 'purchase'
    `).run(payment.user_id, payment.path_id, new Date().toISOString());
  }
}

export function createCheckout({ user, planCode, pathId }) {
  const plan = db.prepare("SELECT * FROM plans WHERE code = ?").get(planCode);
  if (!plan) throw new HttpError(404, "That membership plan was not found.");
  if (plan.code !== "path") throw new HttpError(403, "Membership is set by an administrator.");
  if (plan.code === "path") {
    const pathRow = db.prepare("SELECT id, title FROM learning_paths WHERE id = ?").get(pathId);
    if (!pathRow) throw new HttpError(400, "Choose a learning path to purchase.");
    if (canCertifyPath(user, pathRow.id)) throw new HttpError(400, "You already have certificate access for this path.");
  } else if (plan.tier && tierRank(user.membership_tier) >= tierRank(plan.tier)) {
    throw new HttpError(400, "Your membership already includes this plan.");
  }

  const existing = db.prepare(`
    SELECT * FROM payments
    WHERE user_id = ? AND plan_code = ? AND IFNULL(path_id, '') = IFNULL(?, '') AND status = 'pending'
    ORDER BY id DESC LIMIT 1
  `).get(user.id, plan.code, pathId || null);
  if (existing) return presentPayment(existing, plan);

  const now = new Date().toISOString();
  const gatewayRef = `sandbox_${randomBytes(8).toString("hex")}`;
  const info = db.prepare(`
    INSERT INTO payments (user_id, plan_code, path_id, amount_cents, currency, status, gateway, gateway_ref, created_at)
    VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)
  `).run(user.id, plan.code, pathId || null, plan.price_cents, plan.currency, GATEWAY, gatewayRef, now);
  const payment = db.prepare("SELECT * FROM payments WHERE id = ?").get(Number(info.lastInsertRowid));
  return presentPayment(payment, plan);
}

export function confirmCheckout({ user, paymentId }) {
  return transaction(() => {
    const payment = db.prepare("SELECT * FROM payments WHERE id = ? AND user_id = ?").get(paymentId, user.id);
    if (!payment) throw new HttpError(404, "That order was not found.");
    const plan = db.prepare("SELECT * FROM plans WHERE code = ?").get(payment.plan_code);
    if (payment.status === "paid") return presentPayment(payment, plan);
    if (plan.code !== "path") throw new HttpError(403, "Membership is set by an administrator.");
    if (payment.status !== "pending") throw new HttpError(400, "This order can no longer be paid.");
    const paidAt = new Date().toISOString();
    db.prepare("UPDATE payments SET status = 'paid', paid_at = ? WHERE id = ?").run(paidAt, payment.id);
    applyPaid(payment);
    const paid = db.prepare("SELECT * FROM payments WHERE id = ?").get(payment.id);
    return presentPayment(paid, plan);
  });
}

export function listPayments(userId) {
  return db.prepare(`
    SELECT payments.*, plans.name AS plan_name, plans.name_zh AS plan_name_zh
    FROM payments
    JOIN plans ON plans.code = payments.plan_code
    WHERE payments.user_id = ?
    ORDER BY payments.id DESC
  `).all(userId).map((row) => presentPayment(row, { name: row.plan_name, name_zh: row.plan_name_zh }));
}
