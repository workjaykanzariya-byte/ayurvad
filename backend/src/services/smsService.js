const prisma = require('../config/db');

class SmsService {
  async sendSms({ phone, content }) {
    console.log(`[SmsService] Sending SMS to: ${phone} | Content: ${content}`);
    let status = 'SENT';

    try {
      await prisma.notificationLog.create({
        data: {
          type: 'SMS',
          recipient: phone,
          content,
          status,
        },
      });
    } catch (error) {
      console.error('[SmsService] Failed to write notification log:', error.message);
    }
  }

  async sendOtp(phone, otp) {
    const content = `[Ayurvade] Your secure verification OTP is ${otp}. Valid for 5 minutes. Do not share this code.`;
    await this.sendSms({ phone, content });
  }

  async sendOrderConfirmation(order, phone) {
    const content = `[Ayurvade] Hello! Your order #${order.id} has been confirmed. Total Amount: INR ${order.totalAmount}. Thank you for choosing natural health.`;
    await this.sendSms({ phone, content });
  }

  async sendOrderStatusChange(order, phone, previousStatus) {
    const content = `[Ayurvade] Order #${order.id} update: status moved from ${previousStatus} to ${order.status}. Track it on our website.`;
    await this.sendSms({ phone, content });
  }
}

module.exports = new SmsService();
