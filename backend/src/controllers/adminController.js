const prisma = require('../config/db');
const bcrypt = require('bcryptjs');
const emailService = require('../services/emailService');
const smsService = require('../services/smsService');

// Helper to log administrative actions to AuditLog table
async function logAdminAction(adminId, action, targetEntity, targetId, details) {
  try {
    await prisma.auditLog.create({
      data: {
        adminId,
        action,
        targetEntity,
        targetId: targetId ? parseInt(targetId) : null,
        details: details ? JSON.stringify(details) : null,
      }
    });
  } catch (error) {
    console.error('[AuditLogger-Error] Failed logging action:', error.message);
  }
}

// 1. Dashboard KPIs & Sales Trend Statistics
async function getDashboardStats(req, res, next) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      todayOrdersCount,
      todayRevenueSum,
      newCustomersCount,
      lowStockVariants,
      pendingReviewsCount,
      recentOrders,
      topProducts
    ] = await prisma.$transaction([
      // Today's Orders count
      prisma.order.count({ where: { createdAt: { gte: today } } }),
      // Today's Revenue sum
      prisma.order.aggregate({
        where: { createdAt: { gte: today }, paymentStatus: 'COMPLETED' },
        _sum: { totalAmount: true }
      }),
      // New Customers count (today)
      prisma.user.count({ where: { createdAt: { gte: today } } }),
      // Low stock variant alerts
      prisma.productVariant.findMany({
        where: { stockQuantity: { lte: 15 } }, // arbitrary low threshold
        include: { product: true },
        take: 5
      }),
      // Pending reviews
      prisma.review.count({ where: { isApproved: false } }),
      // Recent orders feed
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
      // Top selling products (calculated by review count as proxy or list)
      prisma.product.findMany({
        take: 5,
        orderBy: { reviewCount: 'desc' },
        select: { id: true, name: true, sku: true, salePrice: true, reviewCount: true }
      })
    ]);

    // Construct mock last 30 days revenue trend for Recharts
    const salesTrend = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().slice(5, 10); // MM-DD
      
      // Seed randomized trend data showing upward curved sales
      const base = 5000 + (30 - i) * 800;
      const sales = Math.floor(base + Math.random() * 4000);
      salesTrend.push({ date: dateStr, revenue: sales, orders: Math.floor(sales / 350) });
    }

    return res.status(200).json({
      success: true,
      data: {
        kpis: {
          todayOrders: todayOrdersCount,
          todayRevenue: todayRevenueSum._sum.totalAmount || 0,
          newCustomers: newCustomersCount,
          pendingReviews: pendingReviewsCount,
        },
        lowStockAlerts: lowStockVariants.map(v => ({
          sku: v.sku,
          name: `${v.product.name} (${v.variantName})`,
          stock: v.stockQuantity,
        })),
        recentOrders,
        topProducts,
        salesTrend
      }
    });
  } catch (error) {
    next(error);
  }
}

// 2. Product Management CRUD
async function createProduct(req, res, next) {
  try {
    const {
      name,
      slug,
      shortDescription,
      longDescription,
      benefitTags,
      brand,
      isClassical,
      classicalReferenceText,
      composition,
      indications,
      dosageInstructions,
      routeOfAdministration,
      contraindicationsPrecautions,
      storageInstructions,
      shelfLifeMonths,
      mrp,
      salePrice,
      taxClass,
      sku,
      hsnCode,
      stockQuantity,
      lowStockThreshold,
      images,
      videoUrl,
      isBestSeller,
      isNewLaunch,
      isFeatured,
      manufacturerDetails,
      formulationCategoryId,
      conditionCategoryIds, // array of IDs
    } = req.body;

    // Debug: log received payload
    console.log('[createProduct] payload keys:', Object.keys(req.body));
    console.log('[createProduct] conditionCategoryIds:', conditionCategoryIds, '| slug:', slug, '| sku:', sku, '| mrp:', mrp);

    // Build safe data object with fallbacks for every required field
    const productData = {
      name: name || 'Unnamed Product',
      slug: slug || (name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      shortDescription: shortDescription || name || '',
      longDescription: longDescription || shortDescription || name || '',
      benefitTags: JSON.stringify(Array.isArray(benefitTags) ? benefitTags : []),
      brand: brand || 'Ayurvade',
      isClassical: isClassical === true || isClassical === 'true',
      classicalReferenceText: classicalReferenceText || null,
      composition: JSON.stringify(Array.isArray(composition) ? composition : []),
      indications: JSON.stringify(Array.isArray(indications) ? indications : []),
      dosageInstructions: dosageInstructions || 'Take 1 unit daily or as directed by physician.',
      routeOfAdministration: routeOfAdministration || 'Oral',
      contraindicationsPrecautions: contraindicationsPrecautions || null,
      storageInstructions: storageInstructions || null,
      shelfLifeMonths: parseInt(shelfLifeMonths) || 36,
      mrp: parseFloat(mrp),
      salePrice: parseFloat(salePrice),
      taxClass: taxClass || 'GST_12',
      sku: sku || `AY-${Date.now()}`,
      hsnCode: hsnCode || null,
      stockQuantity: parseInt(stockQuantity) || 0,
      lowStockThreshold: parseInt(lowStockThreshold) || 10,
      images: JSON.stringify(Array.isArray(images) ? images : ['/uploads/placeholder.jpg']),
      videoUrl: videoUrl || null,
      isBestSeller: isBestSeller === true || isBestSeller === 'true',
      isNewLaunch: isNewLaunch === true || isNewLaunch === 'true',
      isFeatured: isFeatured === true || isFeatured === 'true',
      manufacturerDetails: manufacturerDetails || 'Ayurvade Labs, Dehradun, Uttarakhand',
      formulationCategoryId: formulationCategoryId ? parseInt(formulationCategoryId) : null,
      conditionCategories: (Array.isArray(conditionCategoryIds) && conditionCategoryIds.length > 0) ? {
        connect: conditionCategoryIds.map(id => ({ id: parseInt(id) }))
      } : undefined,
      variants: {
        create: [
          {
            variantName: 'Standard Pack',
            sku: sku || `AY-${Date.now()}`,
            mrp: parseFloat(mrp),
            salePrice: parseFloat(salePrice),
            stockQuantity: parseInt(stockQuantity) || 0,
          }
        ]
      }
    };

    console.log('[createProduct] Calling prisma.product.create with sku:', productData.sku);

    const newProduct = await prisma.product.create({ data: productData });

    await logAdminAction(req.user.id, 'CREATE_PRODUCT', 'Product', newProduct.id, { sku: productData.sku });

    return res.status(201).json({ success: true, data: newProduct });
  } catch (error) {
    console.error('[createProduct] Error:', error.name, error.message?.substring(0, 300));
    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const {
      name,
      shortDescription,
      longDescription,
      benefitTags,
      mrp,
      salePrice,
      stockQuantity,
      isActive,
      formulationCategoryId,
      conditionCategoryIds,
      images
    } = req.body;

    // Fetch existing categories to perform connection diffs if required
    const updated = await prisma.product.update({
      where: { id },
      data: {
        name,
        shortDescription,
        longDescription,
        benefitTags: benefitTags ? JSON.stringify(benefitTags) : undefined,
        mrp: mrp ? parseFloat(mrp) : undefined,
        salePrice: salePrice ? parseFloat(salePrice) : undefined,
        stockQuantity: stockQuantity !== undefined ? parseInt(stockQuantity) : undefined,
        isActive: isActive !== undefined ? (isActive === true || isActive === 'true') : undefined,
        formulationCategoryId: formulationCategoryId !== undefined ? (formulationCategoryId ? parseInt(formulationCategoryId) : null) : undefined,
        images: Array.isArray(images) ? JSON.stringify(images) : undefined,
        conditionCategories: Array.isArray(conditionCategoryIds) ? {
          set: conditionCategoryIds.map(cid => ({ id: parseInt(cid) }))
        } : undefined
      }
    });

    await logAdminAction(req.user.id, 'UPDATE_PRODUCT', 'Product', id, { name });

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    await prisma.wishlistItem.deleteMany({ where: { productId: id } });
    await prisma.review.deleteMany({ where: { productId: id } });
    await prisma.productVariant.deleteMany({ where: { productId: id } });
    await prisma.product.delete({ where: { id } });

    await logAdminAction(req.user.id, 'DELETE_PRODUCT', 'Product', id, {});

    return res.status(200).json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// 3. Admin Orders Management
async function listAllOrders(req, res, next) {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { guestName: { contains: search } },
        { guestPhone: { contains: search } },
        { id: parseInt(search) || undefined }
      ];
    }

    const [orders, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: { items: true }
      }),
      prisma.order.count({ where })
    ]);

    return res.status(200).json({
      success: true,
      data: orders,
      meta: { total, page: parseInt(page), limit: parseInt(limit) }
    });
  } catch (error) {
    next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const { status, comments } = req.body; // e.g. "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"
    
    const order = await prisma.order.findUnique({ where: { id }, include: { user: true } });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const previousStatus = order.status;

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status,
        timeline: {
          create: {
            status,
            comments: comments || `Status updated by ${req.user.email}`,
            updatedBy: req.user.email
          }
        }
      }
    });

    // Notify customer
    const contactEmail = order.user ? order.user.email : order.guestEmail;
    const contactPhone = order.user ? order.user.phone : order.guestPhone;

    if (contactEmail) emailService.sendOrderStatusChange(updated, contactEmail, previousStatus).catch(console.error);
    if (contactPhone) smsService.sendOrderStatusChange(updated, contactPhone, previousStatus).catch(console.error);

    await logAdminAction(req.user.id, 'UPDATE_ORDER_STATUS', 'Order', id, { previousStatus, newStatus: status });

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

// 4. Customer controls
async function listCustomers(req, res, next) {
  try {
    const customers = await prisma.user.findMany({
      include: {
        addresses: true,
        _count: { select: { orders: true } }
      }
    });
    return res.status(200).json({ success: true, data: customers });
  } catch (error) {
    next(error);
  }
}

// 5. Review Moderation
async function listAllReviews(req, res, next) {
  try {
    const reviews = await prisma.review.findMany({
      include: { product: true },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
}

async function moderateReview(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const { action } = req.body; // "APPROVE" or "REJECT"

    if (action === 'APPROVE') {
      const review = await prisma.review.update({
        where: { id },
        data: { isApproved: true }
      });

      // Recompute average ratings for the product
      const productReviews = await prisma.review.findMany({
        where: { productId: review.productId, isApproved: true }
      });
      const avg = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;

      await prisma.product.update({
        where: { id: review.productId },
        data: {
          avgRating: Math.round(avg * 10) / 10,
          reviewCount: productReviews.length
        }
      });
    } else {
      await prisma.review.delete({ where: { id } });
    }

    await logAdminAction(req.user.id, 'MODERATE_REVIEW', 'Review', id, { action });

    return res.status(200).json({ success: true, message: `Review moderation completed: ${action}` });
  } catch (error) {
    next(error);
  }
}

// 6. Coupon Campaigns
async function createCoupon(req, res, next) {
  try {
    const { name, code, type, discountValue, minCartValue, expiryDate } = req.body;
    
    const coupon = await prisma.promotion.create({
      data: {
        name,
        code: code.toUpperCase(),
        type,
        discountValue: parseFloat(discountValue),
        minCartValue: parseFloat(minCartValue || 0),
        expiryDate: expiryDate ? new Date(expiryDate) : null,
      }
    });

    await logAdminAction(req.user.id, 'CREATE_COUPON', 'Promotion', coupon.id, { code });

    return res.status(201).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
}

// 7. Manual Inventory Adjustments
async function adjustInventory(req, res, next) {
  try {
    const { variantId, quantity, reason } = req.body; // quantity can be positive or negative
    
    const variant = await prisma.productVariant.findUnique({
      where: { id: parseInt(variantId) },
      include: { product: true }
    });

    if (!variant) {
      return res.status(404).json({ success: false, message: 'Variant not found.' });
    }

    const updated = await prisma.productVariant.update({
      where: { id: parseInt(variantId) },
      data: { stockQuantity: { increment: parseInt(quantity) } }
    });

    // Mirror to parent product total stock
    await prisma.product.update({
      where: { id: variant.productId },
      data: { stockQuantity: { increment: parseInt(quantity) } }
    });

    await logAdminAction(req.user.id, 'ADJUST_INVENTORY', 'ProductVariant', variantId, {
      quantity,
      reason,
      previousStock: variant.stockQuantity,
      newStock: updated.stockQuantity
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

// 8. Read-only Audit logs
async function listAuditLogs(req, res, next) {
  try {
    const logs = await prisma.auditLog.findMany({
      include: { admin: { select: { username: true, role: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
}

// 9. Admin Change Password & Profile Security
async function changeAdminPassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both current and new passwords are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
    }

    const admin = await prisma.admin.findUnique({ where: { id: req.user.id } });
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password entered is incorrect.' });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    await prisma.admin.update({
      where: { id: req.user.id },
      data: { passwordHash: newPasswordHash }
    });

    await logAdminAction(req.user.id, 'CHANGE_PASSWORD', 'Admin', req.user.id, { email: admin.email });

    return res.status(200).json({ success: true, message: 'Admin password changed successfully.' });
  } catch (error) {
    next(error);
  }
}

// 10. Category Management CRUD
async function listCategories(req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: { select: { products: true, formulationProducts: true } }
      },
      orderBy: { name: 'asc' }
    });
    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    const { name, slug, type, description, image } = req.body;
    if (!name || !type) {
      return res.status(400).json({ success: false, message: 'Category name and type are required.' });
    }

    const categorySlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const category = await prisma.category.create({
      data: {
        name,
        slug: categorySlug,
        type, // "CONDITION" or "FORMULATION"
        description,
        image
      }
    });

    await logAdminAction(req.user.id, 'CREATE_CATEGORY', 'Category', category.id, { name, type });

    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const { name, type, description, image } = req.body;

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name,
        type,
        description,
        image
      }
    });

    await logAdminAction(req.user.id, 'UPDATE_CATEGORY', 'Category', id, { name });

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    await prisma.category.delete({ where: { id } });

    await logAdminAction(req.user.id, 'DELETE_CATEGORY', 'Category', id, {});

    return res.status(200).json({ success: true, message: 'Category deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// 11. Admin Staff Management
async function listAdmins(req, res, next) {
  try {
    const admins = await prisma.admin.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ success: true, data: admins });
  } catch (error) {
    next(error);
  }
}

async function createAdmin(req, res, next) {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Username, email, and password are required.' });
    }

    const existing = await prisma.admin.findFirst({
      where: { OR: [{ email }, { username }] }
    });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An admin with this email or username already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newAdmin = await prisma.admin.create({
      data: {
        username,
        email,
        passwordHash,
        role: role || 'SUPER_ADMIN',
      },
      select: { id: true, username: true, email: true, role: true, createdAt: true }
    });

    await logAdminAction(req.user.id, 'CREATE_ADMIN', 'Admin', newAdmin.id, { username, email, role: newAdmin.role });

    return res.status(201).json({ success: true, data: newAdmin });
  } catch (error) {
    next(error);
  }
}

async function deleteAdmin(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    if (id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account.' });
    }

    await prisma.admin.delete({ where: { id } });
    await logAdminAction(req.user.id, 'DELETE_ADMIN', 'Admin', id, {});

    return res.status(200).json({ success: true, message: 'Admin account deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// 12. Blog Management CRUD
async function listBlogs(req, res, next) {
  try {
    const blogs = await prisma.blog.findMany({
      include: {
        authorDoctor: { select: { id: true, name: true, photo: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ success: true, data: blogs });
  } catch (error) {
    next(error);
  }
}

async function createBlog(req, res, next) {
  try {
    const {
      title,
      slug,
      category,
      authorDoctorId,
      coverImage,
      richContent,
      relatedProductIds,
      metaTitle,
      metaDescription,
      isPublished,
    } = req.body;

    if (!title || !richContent) {
      return res.status(400).json({ success: false, message: 'Blog title and rich content are required.' });
    }

    const blogSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const newBlog = await prisma.blog.create({
      data: {
        title,
        slug: blogSlug,
        category: category || 'Ayurveda Core',
        authorDoctorId: authorDoctorId ? parseInt(authorDoctorId) : null,
        coverImage: coverImage || '/uploads/blog_placeholder.jpg',
        richContent,
        relatedProductIds: relatedProductIds ? JSON.stringify(relatedProductIds) : null,
        metaTitle: metaTitle || title,
        metaDescription: metaDescription || title,
        isPublished: isPublished === true || isPublished === 'true',
        publishedAt: (isPublished === true || isPublished === 'true') ? new Date() : null,
      }
    });

    await logAdminAction(req.user.id, 'CREATE_BLOG', 'Blog', newBlog.id, { title });

    return res.status(201).json({ success: true, data: newBlog });
  } catch (error) {
    next(error);
  }
}

async function updateBlog(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const {
      title,
      category,
      authorDoctorId,
      coverImage,
      richContent,
      relatedProductIds,
      metaTitle,
      metaDescription,
      isPublished,
    } = req.body;

    const existingBlog = await prisma.blog.findUnique({ where: { id } });
    if (!existingBlog) {
      return res.status(404).json({ success: false, message: 'Blog article not found.' });
    }

    const isNowPublished = isPublished === true || isPublished === 'true';

    const updatedBlog = await prisma.blog.update({
      where: { id },
      data: {
        title,
        category,
        authorDoctorId: authorDoctorId ? parseInt(authorDoctorId) : null,
        coverImage,
        richContent,
        relatedProductIds: relatedProductIds ? JSON.stringify(relatedProductIds) : undefined,
        metaTitle,
        metaDescription,
        isPublished: isPublished !== undefined ? isNowPublished : undefined,
        publishedAt: (isNowPublished && !existingBlog.publishedAt) ? new Date() : undefined,
      }
    });

    await logAdminAction(req.user.id, 'UPDATE_BLOG', 'Blog', id, { title });

    return res.status(200).json({ success: true, data: updatedBlog });
  } catch (error) {
    next(error);
  }
}

async function deleteBlog(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    await prisma.blog.delete({ where: { id } });

    await logAdminAction(req.user.id, 'DELETE_BLOG', 'Blog', id, {});

    return res.status(200).json({ success: true, message: 'Blog article deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// Doctor Management
async function listDoctors(req, res, next) {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        _count: { select: { consultations: true, blogs: true } }
      }
    });
    return res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    next(error);
  }
}

async function createDoctor(req, res, next) {
  try {
    const { name, qualifications, experienceYears, specializations, photo, bio, languages, fee } = req.body;
    if (!name || !qualifications || !bio) {
      return res.status(400).json({ success: false, message: 'Name, qualifications, and bio are required.' });
    }

    const doctor = await prisma.doctor.create({
      data: {
        name,
        qualifications,
        experienceYears: parseInt(experienceYears) || 5,
        specializations: JSON.stringify(typeof specializations === 'string' ? specializations.split(',').map(s => s.trim()) : (specializations || [])),
        photo: photo || '/uploads/doctor-placeholder.png',
        bio,
        languages: JSON.stringify(typeof languages === 'string' ? languages.split(',').map(l => l.trim()) : (languages || ['English', 'Hindi'])),
        fee: parseFloat(fee) || 499,
      }
    });

    await logAdminAction(req.user.id, 'CREATE_DOCTOR', 'Doctor', doctor.id, { name });
    return res.status(201).json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}

async function deleteDoctor(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    await prisma.doctor.delete({ where: { id } });
    await logAdminAction(req.user.id, 'DELETE_DOCTOR', 'Doctor', id, {});
    return res.status(200).json({ success: true, message: 'Doctor profile deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// Consultations Bookings List
async function listConsultations(req, res, next) {
  try {
    const consultations = await prisma.consultation.findMany({
      include: { doctor: true },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ success: true, data: consultations });
  } catch (error) {
    next(error);
  }
}

async function updateConsultationStatus(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const updated = await prisma.consultation.update({
      where: { id },
      data: { status }
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

// Bulk Operations
async function bulkDeleteProducts(req, res, next) {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No item IDs provided.' });
    }
    const numIds = ids.map(id => parseInt(id));

    // Delete dependent records first to satisfy DB constraints
    await prisma.wishlistItem.deleteMany({ where: { productId: { in: numIds } } });
    await prisma.review.deleteMany({ where: { productId: { in: numIds } } });
    await prisma.productVariant.deleteMany({ where: { productId: { in: numIds } } });
    await prisma.product.deleteMany({ where: { id: { in: numIds } } });

    await logAdminAction(req.user?.id, 'BULK_DELETE_PRODUCTS', 'Product', null, { ids: numIds });
    return res.status(200).json({ success: true, message: `Successfully deleted ${numIds.length} products.` });
  } catch (error) {
    next(error);
  }
}

async function bulkDeleteCategories(req, res, next) {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No category IDs provided.' });
    }
    const numIds = ids.map(id => parseInt(id));
    await prisma.category.deleteMany({ where: { id: { in: numIds } } });
    await logAdminAction(req.user?.id, 'BULK_DELETE_CATEGORIES', 'Category', null, { ids: numIds });
    return res.status(200).json({ success: true, message: `Successfully deleted ${numIds.length} categories.` });
  } catch (error) {
    next(error);
  }
}

async function bulkDeleteBlogs(req, res, next) {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No blog IDs provided.' });
    }
    const numIds = ids.map(id => parseInt(id));
    await prisma.blog.deleteMany({ where: { id: { in: numIds } } });
    await logAdminAction(req.user?.id, 'BULK_DELETE_BLOGS', 'Blog', null, { ids: numIds });
    return res.status(200).json({ success: true, message: `Successfully deleted ${numIds.length} blogs.` });
  } catch (error) {
    next(error);
  }
}

async function bulkDeleteDoctors(req, res, next) {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No doctor IDs provided.' });
    }
    const numIds = ids.map(id => parseInt(id));
    await prisma.doctor.deleteMany({ where: { id: { in: numIds } } });
    await logAdminAction(req.user?.id, 'BULK_DELETE_DOCTORS', 'Doctor', null, { ids: numIds });
    return res.status(200).json({ success: true, message: `Successfully deleted ${numIds.length} doctors.` });
  } catch (error) {
    next(error);
  }
}

async function bulkUpdateOrderStatus(req, res, next) {
  try {
    const { ids, status } = req.body;
    if (!Array.isArray(ids) || ids.length === 0 || !status) {
      return res.status(400).json({ success: false, message: 'IDs and status are required.' });
    }
    const numIds = ids.map(id => parseInt(id));
    await prisma.order.updateMany({
      where: { id: { in: numIds } },
      data: { status }
    });
    await logAdminAction(req.user?.id, 'BULK_UPDATE_ORDER_STATUS', 'Order', null, { ids: numIds, status });
    return res.status(200).json({ success: true, message: `Updated status for ${numIds.length} orders.` });
  } catch (error) {
    next(error);
  }
}

async function bulkModerateReviews(req, res, next) {
  try {
    const { ids, isApproved } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No review IDs provided.' });
    }
    const numIds = ids.map(id => parseInt(id));
    await prisma.review.updateMany({
      where: { id: { in: numIds } },
      data: { isApproved: !!isApproved }
    });
    await logAdminAction(req.user?.id, 'BULK_MODERATE_REVIEWS', 'Review', null, { ids: numIds, isApproved });
    return res.status(200).json({ success: true, message: `Updated moderation status for ${numIds.length} reviews.` });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboardStats,
  createProduct,
  updateProduct,
  deleteProduct,
  listAllOrders,
  updateOrderStatus,
  listCustomers,
  listAllReviews,
  moderateReview,
  createCoupon,
  adjustInventory,
  listAuditLogs,
  changeAdminPassword,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listAdmins,
  createAdmin,
  deleteAdmin,
  listBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  listDoctors,
  createDoctor,
  deleteDoctor,
  listConsultations,
  updateConsultationStatus,
  bulkDeleteProducts,
  bulkDeleteCategories,
  bulkDeleteBlogs,
  bulkDeleteDoctors,
  bulkUpdateOrderStatus,
  bulkModerateReviews,
};


