const prisma = require('../config/db');
const paymentService = require('../services/paymentService');
const emailService = require('../services/emailService');
const smsService = require('../services/smsService');
const { generateInvoicePDF } = require('../services/pdfService');

// Calculate shipping fees, GST taxes, and coupon discounts
async function calculateCheckout(req, res, next) {
  try {
    const { items, couponCode } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items list is required.' });
    }

    const calculation = await calculateCartTotals(items, couponCode);

    return res.status(200).json({
      success: true,
      data: calculation,
    });
  } catch (error) {
    next(error);
  }
}

// Transactional Order Placement
async function placeOrder(req, res, next) {
  try {
    const {
      items,
      couponCode,
      shippingAddress,
      billingAddress,
      paymentMethod, // "COD", "RAZORPAY", "STRIPE"
      guestInfo // Optional: { name, email, phone }
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items are required.' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'Shipping address is required.' });
    }

    const userId = req.user ? req.user.id : null;

    // 1. Calculate final metrics
    const metrics = await calculateCartTotals(items, couponCode);

    const cleanShipping = typeof shippingAddress === 'string' ? JSON.parse(shippingAddress) : shippingAddress;
    const cleanBilling = typeof billingAddress === 'string' ? JSON.parse(billingAddress) : (billingAddress || cleanShipping);

    // 2. Perform DB operations atomically
    const order = await prisma.$transaction(async (tx) => {
      // Validate stock levels and decrement
      const orderItemsData = [];

      for (const item of items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: { product: true }
        });

        if (!variant) {
          throw new Error(`Product variant ID ${item.variantId} not found.`);
        }

        if (variant.stockQuantity < item.quantity) {
          throw new Error(`Insufficient stock for ${variant.product.name} (${variant.variantName}). Only ${variant.stockQuantity} remaining.`);
        }

        // Decrement variant stock
        const updatedVariant = await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stockQuantity: { decrement: item.quantity } }
        });

        // Decrement parent product overall stock
        await tx.product.update({
          where: { id: variant.productId },
          data: { stockQuantity: { decrement: item.quantity } }
        });

        // Trigger email warning asynchronously if below threshold
        if (updatedVariant.stockQuantity <= variant.product.lowStockThreshold) {
          // Fire-and-forget warning
          emailService.sendLowStockWarning(updatedVariant).catch(console.error);
        }

        // Calculate tax based on class
        let taxPercent = 12; // default
        if (variant.product.taxClass === 'GST_5') taxPercent = 5;
        if (variant.product.taxClass === 'GST_18') taxPercent = 18;

        const lineTotal = variant.salePrice * item.quantity;

        orderItemsData.push({
          productVariantId: variant.id,
          productName: variant.product.name,
          variantName: variant.variantName,
          price: variant.salePrice,
          quantity: item.quantity,
          taxPercentage: taxPercent,
          total: lineTotal,
        });
      }

      // Save order
      const newOrder = await tx.order.create({
        data: {
          userId,
          guestName: userId ? null : (guestInfo?.name || 'Guest Customer'),
          guestEmail: userId ? null : guestInfo?.email,
          guestPhone: userId ? null : guestInfo?.phone,
          subtotal: metrics.subtotal,
          taxAmount: metrics.tax,
          shippingAmount: metrics.shipping,
          discountAmount: metrics.discount,
          totalAmount: metrics.total,
          couponCode: metrics.appliedCoupon ? metrics.appliedCoupon.code : null,
          status: 'PENDING',
          paymentMethod,
          paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PENDING',
          shippingAddress: JSON.stringify(cleanShipping),
          billingAddress: JSON.stringify(cleanBilling),
          items: {
            create: orderItemsData,
          },
          timeline: {
            create: {
              status: 'PENDING',
              comments: 'Order created via checkout checkout process.',
              updatedBy: userId ? `CUSTOMER_ID_${userId}` : 'GUEST_CHECKOUT',
            }
          }
        },
        include: {
          items: true,
        }
      });

      return newOrder;
    });

    // 3. Initiate payment gateway session if not COD
    let paymentGatewayPayload = null;
    if (paymentMethod !== 'COD') {
      paymentGatewayPayload = await paymentService.createPayment({
        amount: order.totalAmount,
        currency: 'INR',
        provider: paymentMethod,
        orderId: order.id
      });
    } else {
      // Send COD notifications immediately
      const contactEmail = req.user ? req.user.email : guestInfo?.email;
      const contactPhone = req.user ? req.user.phone : guestInfo?.phone;

      if (contactEmail) emailService.sendOrderConfirmation(order, contactEmail).catch(console.error);
      if (contactPhone) smsService.sendOrderConfirmation(order, contactPhone).catch(console.error);
    }

    return res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      data: {
        orderId: order.id,
        totalAmount: order.totalAmount,
        paymentGatewayPayload,
      }
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
}

// Verify signature and capture payment
async function verifyPayment(req, res, next) {
  try {
    const { orderId, paymentId, signature, provider } = req.body;
    if (!orderId || !paymentId) {
      return res.status(400).json({ success: false, message: 'OrderId and PaymentId are required.' });
    }

    // Verify transaction
    const verification = await paymentService.verifyPayment({
      provider,
      paymentId,
      orderId,
      signature
    });

    if (!verification.verified) {
      await prisma.order.update({
        where: { id: parseInt(orderId) },
        data: {
          paymentStatus: 'FAILED',
          timeline: {
            create: {
              status: 'PENDING',
              comments: `Payment verification failed. Gateway Ref: ${paymentId}`,
              updatedBy: 'SYSTEM',
            }
          }
        }
      });
      return res.status(400).json({ success: false, message: verification.message || 'Payment verification failed.' });
    }

    // Update order status to CONFIRMED
    const updatedOrder = await prisma.order.update({
      where: { id: parseInt(orderId) },
      data: {
        paymentStatus: 'COMPLETED',
        status: 'CONFIRMED',
        paymentId,
        timeline: {
          create: {
            status: 'CONFIRMED',
            comments: `Payment verified successfully via ${provider}. Transaction Ref: ${paymentId}`,
            updatedBy: 'SYSTEM',
          }
        }
      },
      include: { user: true }
    });

    // Credit loyalty points to logged-in user
    if (updatedOrder.userId) {
      const earnedPoints = Math.floor(updatedOrder.totalAmount / 10); // ₹10 = 1 loyalty point
      await prisma.user.update({
        where: { id: updatedOrder.userId },
        data: { loyaltyPoints: { increment: earnedPoints } }
      });
    }

    // Trigger confirmations
    const contactEmail = updatedOrder.user ? updatedOrder.user.email : updatedOrder.guestEmail;
    const contactPhone = updatedOrder.user ? updatedOrder.user.phone : updatedOrder.guestPhone;

    if (contactEmail) emailService.sendOrderConfirmation(updatedOrder, contactEmail).catch(console.error);
    if (contactPhone) smsService.sendOrderConfirmation(updatedOrder, contactPhone).catch(console.error);

    return res.status(200).json({
      success: true,
      message: 'Payment verified and order confirmed.',
      data: { orderId: updatedOrder.id, status: updatedOrder.status }
    });
  } catch (error) {
    next(error);
  }
}

// User order history
async function getMyOrders(req, res, next) {
  try {
    const userId = req.user.id;
    const orders = await prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

// Detailed order info
async function getOrderDetail(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true, timeline: true }
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Restrict access to owner or administrator
    if (!req.user.isAdmin && order.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized access to this order.' });
    }

    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

// Generate Professional PDF Invoice download
async function downloadInvoice(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true, user: true }
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Verify ownership or admin access
    if (!req.user.isAdmin && order.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized invoice request.' });
    }

    // Stream PDF document
    return generateInvoicePDF(order, res);
  } catch (error) {
    next(error);
  }
}

/* -------------------------------------------------------------------------- */
/*                              Helper Utilities                              */
/* -------------------------------------------------------------------------- */

async function calculateCartTotals(items, couponCode) {
  let subtotal = 0;
  let tax = 0;

  for (const item of items) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: item.variantId },
      include: { product: true }
    });
    if (!variant) {
      throw new Error(`Variant ID ${item.variantId} does not exist.`);
    }

    const itemTotal = variant.salePrice * item.quantity;
    subtotal += itemTotal;

    // India GST rates per category
    let rate = 0.12; // default
    if (variant.product.taxClass === 'GST_5') rate = 0.05;
    else if (variant.product.taxClass === 'GST_18') rate = 0.18;

    // GST is calculated as component inside the price or added on top.
    // Standard e-commerce adds tax on top of discount subtotal or calculates inside.
    // We will add average tax on top of line items.
    tax += itemTotal * rate;
  }

  // Calculate discounts
  let discount = 0;
  let appliedCoupon = null;

  if (couponCode) {
    const coupon = await prisma.promotion.findUnique({
      where: { code: couponCode, isActive: true }
    });

    if (coupon) {
      if (coupon.expiryDate && new Date() > coupon.expiryDate) {
        // Expired
      } else if (subtotal >= coupon.minCartValue) {
        appliedCoupon = coupon;
        if (coupon.type === 'PERCENTAGE') {
          discount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount && discount > coupon.maxDiscount) {
            discount = coupon.maxDiscount;
          }
        } else if (coupon.type === 'FLAT') {
          discount = coupon.discountValue;
        } else if (coupon.type === 'FREE_GIFT') {
          // Free gift variant is appended, discount remains 0
        }
      }
    }
  }

  // Calculate shipping: Free shipping above ₹1000, else ₹50
  const shipping = subtotal - discount >= 1000 ? 0 : 50;

  const total = Math.max(0, subtotal - discount + tax + shipping);

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    tax: Math.round(tax * 100) / 100,
    shipping,
    discount: Math.round(discount * 100) / 100,
    total: Math.round(total * 100) / 100,
    appliedCoupon,
  };
}

module.exports = {
  calculateCheckout,
  placeOrder,
  verifyPayment,
  getMyOrders,
  getOrderDetail,
  downloadInvoice,
};
