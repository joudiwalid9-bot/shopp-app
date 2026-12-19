const nodemailer = require('nodemailer');

const { receiptBuffer } = require('./receipt');

// --- Brand palette (mirrors the storefront / receipt) ---
const BRAND = '#2f5d4a';
const BRAND_INK = '#26493a';
const INK = '#1b241f';
const MUTED = '#515b53';
const PAPER = '#f4f1ea';
const SURFACE = '#ffffff';
const LINE = '#e2e6dc';

const FROM = process.env.MAIL_FROM || 'Tag <no-reply@tag.local>';

// Human-friendly copy for each status the admin can set.
const STATUS_COPY = {
  received: 'We’ve received your order and will start preparing it shortly.',
  preparing: 'Good news — your order is being packed by hand right now.',
  'out for delivery': 'Your order is on its way. Keep an eye out for the delivery.',
  delivered: 'Your order has been delivered. We hope you love it.',
  cancelled: 'Your order has been cancelled. If this wasn’t you, please get in touch.',
};

// Lazily-created singleton transport. With SMTP_* env vars set (e.g. Mailtrap),
// we use those; otherwise we spin up a disposable Ethereal test inbox and log a
// preview URL for every message. createTransport itself never connects, so this
// only does I/O when falling back to Ethereal (which needs one network call).
let transportPromise = null;
let usingEthereal = false;

function getTransport() {
  if (transportPromise) return transportPromise;

  transportPromise = (async () => {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;

    if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
      return nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT) || 587,
        secure: String(SMTP_SECURE) === 'true',
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      });
    }

    // No SMTP configured → throwaway Ethereal account (captures, never delivers).
    const account = await nodemailer.createTestAccount();
    usingEthereal = true;
    console.log(
      `[mail] No SMTP_* env set — using an Ethereal test inbox (${account.user}). ` +
        'Messages are captured, not delivered; open the preview links below to view them.'
    );
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: account.user, pass: account.pass },
    });
  })();

  return transportPromise;
}

// Send one message. This NEVER throws: a mail failure must not break the order
// flow, so every error is caught and logged and the caller carries on.
async function send(message) {
  try {
    const transport = await getTransport();
    const info = await transport.sendMail({ from: FROM, ...message });
    const preview = usingEthereal ? nodemailer.getTestMessageUrl(info) : null;
    console.log(
      `[mail] sent "${message.subject}" → ${message.to}` +
        (preview ? `  preview: ${preview}` : ` (${info.messageId})`)
    );
    return info;
  } catch (err) {
    console.error(`[mail] FAILED "${message.subject}" → ${message.to}: ${err.message}`);
    return null;
  }
}

const money = (n) => `$${Number(n || 0).toFixed(2)}`;
const invoiceNo = (order) => `#${String(order._id).slice(-6).toUpperCase()}`;
const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

// Shared branded shell so both emails read as one system.
function shell(heading, intro, bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${PAPER};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:28px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${SURFACE};border:1px solid ${LINE};border-radius:14px;overflow:hidden;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
        <tr><td style="background:${BRAND};padding:22px 32px;">
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:700;color:${SURFACE};letter-spacing:.5px;">Tag</div>
          <div style="font-size:12px;color:#cfe0d6;margin-top:2px;">A small clothing shop</div>
        </td></tr>
        <tr><td style="padding:30px 32px 10px;">
          <h1 style="margin:0 0 10px;font-size:20px;line-height:1.3;color:${INK};">${heading}</h1>
          <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:${MUTED};">${intro}</p>
          ${bodyHtml}
        </td></tr>
        <tr><td style="padding:22px 32px 30px;border-top:1px solid ${LINE};">
          <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:14px;color:${BRAND_INK};">Thank you for shopping with Tag.</p>
          <p style="margin:6px 0 0;font-size:11px;color:${MUTED};">Picked by hand · Cash on delivery</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function itemsTable(order) {
  const rows = order.items
    .map(
      (it) => `<tr>
        <td style="padding:9px 0;border-bottom:1px solid ${LINE};font-size:13px;color:${INK};">${esc(it.name)}
          <span style="color:${MUTED};">· ${esc(it.size)} · ×${it.quantity}</span></td>
        <td style="padding:9px 0;border-bottom:1px solid ${LINE};font-size:13px;color:${INK};text-align:right;white-space:nowrap;">${money(it.price * it.quantity)}</td>
      </tr>`
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${rows}
    <tr>
      <td style="padding:14px 0 0;font-size:15px;font-weight:700;color:${BRAND};">Total</td>
      <td style="padding:14px 0 0;font-size:15px;font-weight:700;color:${BRAND};text-align:right;">${money(order.totalPrice)}</td>
    </tr>
  </table>`;
}

function statusBadge(status) {
  const cancelled = status === 'cancelled';
  const label = String(status).replace(/\b\w/g, (c) => c.toUpperCase());
  return `<span style="display:inline-block;padding:5px 12px;border-radius:999px;font-size:12px;font-weight:600;background:${
    cancelled ? '#f4e3df' : '#e4efe7'
  };color:${cancelled ? '#a23b2d' : BRAND};">${esc(label)}</span>`;
}

// --- Order confirmation (sent right after checkout, with the invoice PDF) ---
async function sendOrderConfirmation(order, user) {
  if (!user || !user.email) return;
  const no = invoiceNo(order);

  let attachments;
  try {
    const pdf = await receiptBuffer(order, user);
    attachments = [{ filename: `tag-receipt-${order._id}.pdf`, content: pdf, contentType: 'application/pdf' }];
  } catch (err) {
    // A broken PDF must not stop the email (or the order) — send it text-only.
    console.error(`[mail] could not render invoice for ${order._id}: ${err.message}`);
  }

  const body = `
    <div style="margin:0 0 18px;font-size:13px;color:${MUTED};">Order ${esc(no)} &nbsp;·&nbsp; delivering to ${esc(order.address)}</div>
    ${itemsTable(order)}
    <p style="margin:22px 0 0;font-size:13px;line-height:1.6;color:${MUTED};">Your receipt is attached as a PDF. You can also download it anytime from your orders page.</p>`;

  await send({
    to: user.email,
    subject: `Your Tag order ${no} is confirmed`,
    text:
      `Hi ${user.name || 'there'},\n\n` +
      `Thanks for your order! We've received order ${no} (${money(order.totalPrice)}) and will prepare it shortly.\n` +
      `Delivering to: ${order.address}\n\n` +
      `Your receipt is attached as a PDF.\n\n— Tag`,
    html: shell(
      `Order ${esc(no)} confirmed`,
      `Hi ${esc(user.name || 'there')}, thanks for your order — we’ve received it and will start preparing it shortly.`,
      body
    ),
    attachments,
  });
}

// --- Status update (sent whenever an order moves to a new status) ---
async function sendStatusUpdate(order, user) {
  if (!user || !user.email) return;
  const no = invoiceNo(order);
  const line = STATUS_COPY[order.status] || `Your order status is now “${order.status}”.`;

  const body = `
    <div style="margin:0 0 18px;">${statusBadge(order.status)}</div>
    <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:${INK};">${esc(line)}</p>
    ${itemsTable(order)}`;

  await send({
    to: user.email,
    subject: `Your Tag order ${no} is now “${order.status}”`,
    text:
      `Hi ${user.name || 'there'},\n\n` +
      `Update on order ${no}: ${line}\n` +
      `Order total: ${money(order.totalPrice)}\n\n— Tag`,
    html: shell(`Order ${esc(no)} update`, `Hi ${esc(user.name || 'there')}, here’s the latest on your order.`, body),
  });
}

module.exports = { sendOrderConfirmation, sendStatusUpdate };
