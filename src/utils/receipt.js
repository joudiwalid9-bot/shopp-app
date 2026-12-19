const PDFDocument = require('pdfkit');

// Brand palette (light theme — reads well on white paper).
const BRAND = '#2f5d4a';
const BRAND_INK = '#26493a';
const BRAND_ON = '#f7f9f4';
const INK = '#1b241f';
const MUTED = '#515b53';
const LINE = '#d4dacf';
const LINE_STRONG = '#bfc7b8';
const DANGER = '#a23b2d';

// Letter page (612 x 792) with a 50pt margin → content spans x 50..562.
const LEFT = 50;
const RIGHT = 562;
const WIDTH = RIGHT - LEFT;

const fmt = (n) => `$${Number(n || 0).toFixed(2)}`;
const titleCase = (s) => String(s || '').replace(/\b\w/g, (c) => c.toUpperCase());

function statusPill(doc, status, x, y) {
  const label = titleCase(status);
  const cancelled = status === 'cancelled';
  doc.font('Helvetica-Bold').fontSize(8.5);
  const w = doc.widthOfString(label) + 16;
  doc.roundedRect(x, y, w, 15, 7.5).fill(cancelled ? '#f4e3df' : '#e4efe7');
  doc.fillColor(cancelled ? DANGER : BRAND).text(label, x, y + 3.6, { width: w, align: 'center' });
}

// A slightly smaller bottom margin keeps the pinned footer on the page
// instead of overflowing it (pdfkit auto-paginates text past the margin).
const PDF_OPTS = { size: 'letter', margins: { top: 50, bottom: 40, left: 50, right: 50 } };

// Draw the entire invoice onto an existing PDFDocument. Shared by the streaming
// and buffer entry points below; it never calls doc.end() itself.
function drawReceipt(doc, order, user) {
  const placed = new Date(order.createdAt);
  const dateShort = placed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const dateFull = placed.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const invoiceNo = `#${String(order._id).slice(-6).toUpperCase()}`;

  // ---- Header: brand lockup (left) + receipt label (right) ----
  let y = 56;

  doc.fillColor(INK).font('Times-Bold').fontSize(22).text('Tag', LEFT, y + 1);
  doc.fillColor(MUTED).font('Helvetica').fontSize(8.5).text('A small clothing shop', LEFT + 1, y + 27);

  doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(9)
    .text('RECEIPT', RIGHT - 220, y, { width: 220, align: 'right', characterSpacing: 2 });
  doc.fillColor(INK).font('Helvetica-Bold').fontSize(14)
    .text(invoiceNo, RIGHT - 220, y + 14, { width: 220, align: 'right' });
  doc.fillColor(MUTED).font('Helvetica').fontSize(9)
    .text(dateShort, RIGHT - 220, y + 32, { width: 220, align: 'right' });

  y += 56;
  doc.moveTo(LEFT, y).lineTo(RIGHT, y).lineWidth(1.5).strokeColor(BRAND).stroke();
  y += 24;

  // ---- Parties: billed to (left) + order details (right) ----
  const gap = 28;
  const colW = (WIDTH - gap) / 2;
  const rightX = LEFT + colW + gap;

  doc.fillColor(BRAND).font('Helvetica-Bold').fontSize(8.5)
    .text('BILLED TO', LEFT, y, { characterSpacing: 1.5 });
  doc.text('ORDER DETAILS', rightX, y, { characterSpacing: 1.5 });

  const blockTop = y + 15;

  doc.fillColor(INK).font('Helvetica-Bold').fontSize(11).text(user.name, LEFT, blockTop, { width: colW });
  doc.fillColor(MUTED).font('Helvetica').fontSize(9.5);
  doc.text(user.email, LEFT, doc.y + 2, { width: colW });
  doc.text(order.address, LEFT, doc.y + 1, { width: colW });
  const leftBottom = doc.y;

  const rows = [
    ['Order ID', String(order._id)],
    ['Placed', dateFull],
    ['Payment', titleCase(order.paymentMethod)],
  ];
  let ry = blockTop;
  rows.forEach(([k, v]) => {
    doc.fillColor(MUTED).font('Helvetica').fontSize(9.5).text(k, rightX, ry, { width: 64 });
    doc.fillColor(INK).font('Helvetica').fontSize(9.5).text(v, rightX + 66, ry, { width: colW - 66 });
    ry = doc.y + 4;
  });
  doc.fillColor(MUTED).font('Helvetica').fontSize(9.5).text('Status', rightX, ry, { width: 64 });
  statusPill(doc, order.status, rightX + 66, ry - 2);
  const rightBottom = ry + 15;

  y = Math.max(leftBottom, rightBottom) + 24;

  // ---- Items table ----
  const C_ITEM = { x: 62, w: 224, align: 'left' };
  const C_SIZE = { x: 290, w: 52, align: 'center' };
  const C_QTY = { x: 344, w: 48, align: 'center' };
  const C_PRICE = { x: 392, w: 74, align: 'right' };
  const C_AMT = { x: 470, w: 80, align: 'right' };

  function tableHead() {
    doc.roundedRect(LEFT, y, WIDTH, 24, 5).fill(BRAND);
    doc.fillColor(BRAND_ON).font('Helvetica-Bold').fontSize(8.5);
    const hy = y + 8;
    doc.text('ITEM', C_ITEM.x, hy, { width: C_ITEM.w, align: 'left', characterSpacing: 0.5 });
    doc.text('SIZE', C_SIZE.x, hy, { width: C_SIZE.w, align: 'center' });
    doc.text('QTY', C_QTY.x, hy, { width: C_QTY.w, align: 'center' });
    doc.text('PRICE', C_PRICE.x, hy, { width: C_PRICE.w, align: 'right' });
    doc.text('AMOUNT', C_AMT.x, hy, { width: C_AMT.w, align: 'right' });
    y += 24 + 8;
  }

  tableHead();

  order.items.forEach((it) => {
    if (y > 690) {
      doc.addPage();
      y = 60;
      tableHead();
    }
    const amount = it.price * it.quantity;
    doc.fillColor(INK).font('Helvetica-Bold').fontSize(10).text(it.name, C_ITEM.x, y, { width: C_ITEM.w });
    const nameBottom = doc.y;
    doc.fillColor(MUTED).font('Helvetica').fontSize(10);
    doc.text(it.size, C_SIZE.x, y, { width: C_SIZE.w, align: 'center' });
    doc.text(String(it.quantity), C_QTY.x, y, { width: C_QTY.w, align: 'center' });
    doc.text(fmt(it.price), C_PRICE.x, y, { width: C_PRICE.w, align: 'right' });
    doc.fillColor(INK).font('Helvetica-Bold').text(fmt(amount), C_AMT.x, y, { width: C_AMT.w, align: 'right' });

    y = Math.max(nameBottom, y + 14) + 9;
    doc.moveTo(LEFT, y - 5).lineTo(RIGHT, y - 5).lineWidth(0.5).strokeColor(LINE).stroke();
  });

  // ---- Totals ----
  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const totX = 360;
  const valX = 470;
  const valW = 80;
  y += 12;

  doc.font('Helvetica').fontSize(10).fillColor(MUTED).text('Subtotal', totX, y, { width: 100 });
  doc.fillColor(INK).text(fmt(subtotal), valX, y, { width: valW, align: 'right' });
  y = doc.y + 8;
  doc.moveTo(totX, y).lineTo(RIGHT, y).lineWidth(0.7).strokeColor(LINE_STRONG).stroke();
  y += 10;

  doc.font('Helvetica-Bold').fontSize(14).fillColor(BRAND).text('Total', totX, y, { width: 100 });
  doc.fillColor(BRAND).text(fmt(order.totalPrice), valX, y, { width: valW, align: 'right' });
  y = doc.y + 4;
  doc.font('Helvetica').fontSize(8.5).fillColor(MUTED)
    .text(`Paid via ${titleCase(order.paymentMethod)}`, totX, y, { width: RIGHT - totX, align: 'right' });

  // ---- Footer (pinned near the bottom; lineBreak:false avoids auto page-breaks) ----
  const footY = 720;
  doc.moveTo(LEFT, footY - 16).lineTo(RIGHT, footY - 16).lineWidth(0.5).strokeColor(LINE).stroke();
  doc.font('Times-Italic').fontSize(10.5).fillColor(BRAND_INK)
    .text('Thank you for shopping with Tag.', LEFT, footY - 8, { width: WIDTH, align: 'center', lineBreak: false });
  doc.font('Helvetica').fontSize(8).fillColor(MUTED)
    .text('Picked by hand  ·  Cash on delivery  ·  tag', LEFT, footY + 8, { width: WIDTH, align: 'center', lineBreak: false });
}

// Generate the invoice PDF on the fly and pipe it straight to the response.
// The caller must have already set access control; this only writes the body.
function streamReceipt(order, user, res) {
  const doc = new PDFDocument(PDF_OPTS);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="tag-receipt-${order._id}.pdf"`);
  doc.pipe(res);
  drawReceipt(doc, order, user);
  doc.end();
}

// Render the same invoice to an in-memory Buffer (used for email attachments).
function receiptBuffer(order, user) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument(PDF_OPTS);
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    drawReceipt(doc, order, user);
    doc.end();
  });
}

module.exports = { streamReceipt, receiptBuffer };
