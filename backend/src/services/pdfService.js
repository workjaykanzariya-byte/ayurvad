const PDFDocument = require('pdfkit');

function parseShippingAddress(raw) {
  if (!raw) return { recipientName: 'Valued Customer', phone: 'N/A', street: 'Address N/A', city: '', state: '', postalCode: '', country: 'India' };

  let res = raw;
  let attempts = 0;
  while (typeof res === 'string' && attempts < 5) {
    const trimmed = res.trim();
    if (!trimmed.startsWith('{') && !trimmed.startsWith('"') && !trimmed.startsWith('[')) break;
    try {
      res = JSON.parse(res);
    } catch (e) {
      break;
    }
    attempts++;
  }

  if (typeof res === 'object' && res !== null) {
    return {
      recipientName: res.recipientName || 'Valued Customer',
      phone: res.phone || 'N/A',
      street: res.street || 'Address N/A',
      city: res.city || '',
      state: res.state || '',
      postalCode: res.postalCode || '',
      country: res.country || 'India'
    };
  }

  // Regex fallback for truncated or corrupted JSON strings
  const str = String(raw);
  if (str.includes('{') && str.includes(':')) {
    const getMatch = (key) => {
      const match = str.match(new RegExp(`"${key}"\\s*:\\s*"([^"]*)`));
      return match ? match[1] : '';
    };

    const recipientName = getMatch('recipientName');
    const phone = getMatch('phone');
    const street = getMatch('street');
    const city = getMatch('city');
    const state = getMatch('state');
    const postalCode = getMatch('postalCode');
    const country = getMatch('country') || 'India';

    if (recipientName || street) {
      return {
        recipientName: recipientName || 'Valued Customer',
        phone: phone || 'N/A',
        street: street || 'Address N/A',
        city: city || '',
        state: state || '',
        postalCode: postalCode || '',
        country
      };
    }
  }

  return {
    recipientName: 'Valued Customer',
    phone: 'N/A',
    street: str,
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  };
}

function generateInvoicePDF(order, res) {
  const doc = new PDFDocument({ size: 'A4', margin: 36 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=Invoice-${order.id}.pdf`);

  doc.pipe(res);

  // Styling Palette
  const primary = '#134e4a';      // Deep Emerald
  const darkText = '#0f172a';     // Slate 900
  const mutedText = '#475569';    // Slate 600
  const lightBg = '#f8fafc';      // Slate 50
  const borderClr = '#cbd5e1';    // Slate 300

  // 1. Top Brand Header Bar
  doc.rect(0, 0, doc.page.width, 105).fill(primary);

  doc.fillColor('#ffffff')
     .font('Helvetica-Bold')
     .fontSize(22)
     .text('AYURVADE APOTHECARY', 36, 26);

  doc.fontSize(8.5)
     .font('Helvetica')
     .text('Classical Kerala Ayurvedic Formulations & Natural Remedies', 36, 54)
     .text('Govt Mfg License: DL-232-AYUR | GSTIN: 32AAAAA0000A1Z5', 36, 68)
     .text('Web: www.ayurvade.com | Email: care@ayurvade.com', 36, 82);

  doc.fillColor('#ffffff')
     .font('Helvetica-Bold')
     .fontSize(16)
     .text('TAX INVOICE', 380, 28, { align: 'right' });

  doc.fontSize(9.5)
     .font('Helvetica')
     .text(`Invoice Ref: #INV-${order.id}`, 380, 52, { align: 'right' })
     .text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, 380, 68, { align: 'right' })
     .text(`Status: ${order.status}`, 380, 84, { align: 'right' });

  let y = 120;

  // 2. Customer & Shipping Details Boxes
  const shipping = parseShippingAddress(order.shippingAddress);
  const custName = order.guestName || order.user?.name || shipping.recipientName;
  const custEmail = order.guestEmail || order.user?.email || 'N/A';
  const custPhone = order.guestPhone || order.user?.phone || shipping.phone;

  const boxWidth = 252;
  const boxHeight = 100;

  // Left Box: Customer Info
  doc.roundedRect(36, y, boxWidth, boxHeight, 8).fillAndStroke(lightBg, borderClr);
  
  doc.fillColor(primary).font('Helvetica-Bold').fontSize(10).text('BILLED TO (CUSTOMER)', 48, y + 10);
  doc.fillColor(darkText).font('Helvetica-Bold').fontSize(9).text(custName, 48, y + 26);
  
  doc.font('Helvetica').fontSize(8.5).fillColor(mutedText);
  doc.text(`Email: ${custEmail}`, 48, y + 42);
  doc.text(`Phone: ${custPhone}`, 48, y + 56);
  doc.text(`Payment: ${order.paymentMethod} (${order.paymentStatus})`, 48, y + 70);

  // Right Box: Shipping Address
  doc.roundedRect(306, y, boxWidth, boxHeight, 8).fillAndStroke(lightBg, borderClr);
  
  doc.fillColor(primary).font('Helvetica-Bold').fontSize(10).text('DELIVER TO (SHIPPING)', 318, y + 10);
  doc.fillColor(darkText).font('Helvetica-Bold').fontSize(9).text(shipping.recipientName, 318, y + 26);
  
  const formattedAddressText = [
    shipping.street,
    [shipping.city, shipping.state, shipping.postalCode ? 'Pincode: ' + shipping.postalCode : ''].filter(Boolean).join(', '),
    `Country: ${shipping.country} | Phone: ${shipping.phone}`
  ].filter(Boolean).join('\n');

  doc.font('Helvetica').fontSize(8).fillColor(mutedText);
  doc.text(formattedAddressText, 318, y + 42, { width: 228, height: 50, lineGap: 3 });

  y += boxHeight + 20;

  // 3. Products Purchased Table Header
  doc.roundedRect(36, y, 522, 24, 4).fill(primary);

  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);
  doc.text('#', 46, y + 7);
  doc.text('Item Description & Variant', 80, y + 7);
  doc.text('Qty', 330, y + 7, { width: 35, align: 'center' });
  doc.text('Unit Price', 375, y + 7, { width: 75, align: 'right' });
  doc.text('Total (Rs.)', 460, y + 7, { width: 85, align: 'right' });

  y += 24;

  // Table Body Rows
  order.items.forEach((item, idx) => {
    const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
    doc.rect(36, y, 522, 28).fill(rowBg);

    doc.fillColor(darkText).font('Helvetica').fontSize(8.5);
    doc.text(`${idx + 1}`, 46, y + 8);
    
    doc.font('Helvetica-Bold').text(item.productName, 80, y + 5, { width: 240 });
    doc.font('Helvetica').fontSize(7.5).fillColor(mutedText).text(`Variant: ${item.variantName}`, 80, y + 16);

    doc.fillColor(darkText).fontSize(8.5);
    doc.text(`${item.quantity}`, 330, y + 8, { width: 35, align: 'center' });
    doc.text(`Rs. ${item.price.toFixed(2)}`, 375, y + 8, { width: 75, align: 'right' });
    doc.text(`Rs. ${item.total.toFixed(2)}`, 460, y + 8, { width: 85, align: 'right' });

    y += 28;
    doc.strokeColor('#e2e8f0').lineWidth(0.5).moveTo(36, y).lineTo(558, y).stroke();
  });

  y += 15;

  // 4. Financial Summary Block
  const sumX = 340;
  const valX = 460;

  doc.font('Helvetica').fontSize(9).fillColor(mutedText);

  doc.text('Subtotal:', sumX, y);
  doc.fillColor(darkText).font('Helvetica-Bold').text(`Rs. ${order.subtotal.toFixed(2)}`, valX, y, { width: 85, align: 'right' });
  y += 16;

  if (order.discountAmount > 0) {
    doc.font('Helvetica').fillColor(mutedText).text('Coupon Discount:', sumX, y);
    doc.fillColor('#16a34a').font('Helvetica-Bold').text(`-Rs. ${order.discountAmount.toFixed(2)}`, valX, y, { width: 85, align: 'right' });
    y += 16;
  }

  doc.font('Helvetica').fillColor(mutedText).text('GST Tax Component:', sumX, y);
  doc.fillColor(darkText).font('Helvetica-Bold').text(`Rs. ${order.taxAmount.toFixed(2)}`, valX, y, { width: 85, align: 'right' });
  y += 16;

  doc.font('Helvetica').fillColor(mutedText).text('Shipping Charge:', sumX, y);
  doc.fillColor(darkText).font('Helvetica-Bold').text(order.shippingAmount === 0 ? 'FREE' : `Rs. ${order.shippingAmount.toFixed(2)}`, valX, y, { width: 85, align: 'right' });
  y += 20;

  // Grand Total Highlight Pill
  doc.roundedRect(sumX - 10, y - 4, 228, 28, 6).fill(primary);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(10.5);
  doc.text('GRAND TOTAL:', sumX, y + 3);
  doc.text(`Rs. ${order.totalAmount.toFixed(2)}`, valX, y + 3, { width: 85, align: 'right' });

  // 5. Footer & Printable Guarantee
  const footerY = 750;
  doc.strokeColor('#cbd5e1').lineWidth(0.5).moveTo(36, footerY).lineTo(558, footerY).stroke();

  doc.fillColor(mutedText)
     .font('Helvetica-Bold')
     .fontSize(8)
     .text('100% Classical Kerala Ayurvedic Guarantee | Certified Organic Ingredients', 36, footerY + 8, { align: 'center' });

  doc.font('Helvetica')
     .fontSize(7.5)
     .text('For order queries, contact care@ayurvade.com or call customer support +91 80 2244 5566.', 36, footerY + 20, { align: 'center' })
     .text('Thank you for choosing wellness with Ayurvade Apothecary!', 36, footerY + 30, { align: 'center' });

  doc.end();
}

module.exports = { generateInvoicePDF };
