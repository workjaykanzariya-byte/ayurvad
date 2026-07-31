const nodemailer = require('nodemailer');
const prisma = require('../config/db');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
      port: parseInt(process.env.SMTP_PORT) || 2525,
      auth: {
        user: process.env.SMTP_USER || 'mock_smtp_user',
        pass: process.env.SMTP_PASS || 'mock_smtp_password',
      },
    });
  }

  async sendEmail({ to, subject, html }) {
    console.log(`[EmailService] Sending Email to: ${to} | Subject: ${subject}`);
    let status = 'SENT';
    
    try {
      // Attempt sending email, bypass errors in mock environments
      if (process.env.NODE_ENV === 'production' && process.env.SMTP_USER !== 'mock_smtp_user') {
        await this.transporter.sendMail({
          from: process.env.SMTP_FROM || 'no-reply@ayurvade.com',
          to,
          subject,
          html,
        });
      } else {
        console.log(`[EmailService-MOCK] Body Snippet: ${html.substring(0, 100)}...`);
      }
    } catch (error) {
      console.error('[EmailService-Error] Failed sending email:', error.message);
      status = 'FAILED';
    }

    try {
      await prisma.notificationLog.create({
        data: {
          type: 'EMAIL',
          recipient: to,
          subject,
          content: html,
          status,
        },
      });
    } catch (logError) {
      console.error('[EmailService] Failed to write notification log:', logError.message);
    }
  }

  async sendOrderConfirmation(order, email) {
    const html = `
      <h1>Order Confirmed!</h1>
      <p>Thank you for shopping at Ayurvade, ${order.guestName || 'Valued Customer'}.</p>
      <p>Your Order ID is <strong>#${order.id}</strong>.</p>
      <p>Total amount: <strong>₹${order.totalAmount}</strong> (incl. taxes).</p>
      <p>Payment Status: ${order.paymentStatus}</p>
      <p>We are packing your items and will update you once shipped.</p>
    `;
    await this.sendEmail({ to: email, subject: `Order Confirmed #${order.id} - Ayurvade`, html });
  }

  async sendOrderStatusChange(order, email, previousStatus) {
    const html = `
      <h1>Order Update!</h1>
      <p>Your Order <strong>#${order.id}</strong> status has changed from <strong>${previousStatus}</strong> to <strong>${order.status}</strong>.</p>
      <p>Track your package anytime from your account dashboard.</p>
    `;
    await this.sendEmail({ to: email, subject: `Order #${order.id} Updated: ${order.status}`, html });
  }

  async sendLowStockWarning(productVariant) {
    const html = `
      <h1>Low Stock Alert</h1>
      <p>Variant: <strong>${productVariant.variantName}</strong> (SKU: ${productVariant.sku}) is running low on stock.</p>
      <p>Current stock: <strong>${productVariant.stockQuantity}</strong> (Threshold: ${productVariant.product?.lowStockThreshold || 10}).</p>
      <p>Please initiate procurement replenishment.</p>
    `;
    // Find admins to notify
    const admins = await prisma.admin.findMany({ where: { role: 'INVENTORY_MANAGER' } });
    const emailList = admins.map(a => a.email);
    if (emailList.length === 0) emailList.push('admin@ayurvade.com');

    for (const email of emailList) {
      await this.sendEmail({ to: email, subject: `CRITICAL ALERT: Low Stock SKU ${productVariant.sku}`, html });
    }
  }
}

module.exports = new EmailService();
