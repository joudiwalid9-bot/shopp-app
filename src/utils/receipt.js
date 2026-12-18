const PDFDocument = require('pdfkit');

// Generate the invoice PDF on the fly and pipe it straight to the response.
// The caller must have already set access control; this only writes the body.
function streamReceipt(order, user, res) {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="invoice-${order._id}.pdf"`);

  doc.pipe(res);

  doc.fontSize(20).text('Shop App', { align: 'center' });
  doc.fontSize(12).text('Invoice', { align: 'center' });
  doc.moveDown();

  doc.fontSize(10);
  doc.text(`Order ID: ${order._id}`);
  doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`);
  doc.text(`Customer: ${user.name} (${user.email})`);
  doc.text(`Address: ${order.address}`);
  doc.text(`Payment: ${order.paymentMethod}`);
  doc.text(`Status: ${order.status}`);
  doc.moveDown();

  doc.fontSize(11).text('Items', { underline: true });
  doc.fontSize(10);
  order.items.forEach((i) => {
    doc.text(
      `${i.name}  (size ${i.size})   ${i.quantity} x ${i.price.toFixed(2)}  =  ${(
        i.price * i.quantity
      ).toFixed(2)}`
    );
  });
  doc.moveDown();

  doc.fontSize(12).text(`Total: ${order.totalPrice.toFixed(2)}`, { align: 'right' });

  doc.end();
}

module.exports = { streamReceipt };
