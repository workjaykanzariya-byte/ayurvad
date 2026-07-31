const prisma = require('../config/db');
const { z } = require('zod');

// Schema for doctor appointment booking
const bookingSchema = z.object({
  doctorId: z.number(),
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date format must be YYYY-MM-DD'),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/, 'Time slot format must be HH:MM'),
  notes: z.string().optional(),
});

// List products with filters, sorting, search, pagination
async function listProducts(req, res, next) {
  try {
    const {
      page = 1,
      limit = 12,
      sort,
      search,
      condition,
      formulation,
      minPrice,
      maxPrice,
      isBestSeller,
      isNewLaunch,
      isFeatured,
      isClassical
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build Prisma query filters
    const where = { isActive: true };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { shortDescription: { contains: search } },
        { longDescription: { contains: search } }
      ];
    }

    if (isBestSeller === 'true') where.isBestSeller = true;
    if (isNewLaunch === 'true') where.isNewLaunch = true;
    if (isFeatured === 'true') where.isFeatured = true;
    if (isClassical === 'true') where.isClassical = true;

    if (minPrice || maxPrice) {
      where.salePrice = {};
      if (minPrice) where.salePrice.gte = parseFloat(minPrice);
      if (maxPrice) where.salePrice.lte = parseFloat(maxPrice);
    }

    // Condition Category filter
    if (condition) {
      where.conditionCategories = {
        some: { slug: condition }
      };
    }

    // Formulation Category filter
    if (formulation) {
      where.formulationCategory = {
        slug: formulation
      };
    }

    // Sorting parameters
    let orderBy = { createdAt: 'desc' };
    if (sort === 'price-asc') orderBy = { salePrice: 'asc' };
    else if (sort === 'price-desc') orderBy = { salePrice: 'desc' };
    else if (sort === 'popularity') orderBy = { reviewCount: 'desc' };
    else if (sort === 'rating') orderBy = { avgRating: 'desc' };

    const [products, totalCount] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          formulationCategory: true,
          conditionCategories: true,
          variants: true,
        }
      }),
      prisma.product.count({ where })
    ]);

    return res.status(200).json({
      success: true,
      data: products,
      meta: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalCount / take)
      }
    });
  } catch (error) {
    next(error);
  }
}

// Get Product details by slug
async function getProductDetail(req, res, next) {
  try {
    const { slug } = req.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        formulationCategory: true,
        conditionCategories: true,
        variants: true,
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: 'desc' },
        }
      }
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
}

// Get dual-taxonomy Category lists
async function listCategories(req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      include: {
        children: true,
        _count: {
          select: { products: true, formulationProducts: true }
        }
      }
    });

    const conditions = categories.filter(c => c.type === 'CONDITION');
    const formulations = categories.filter(c => c.type === 'FORMULATION');

    return res.status(200).json({
      success: true,
      data: { conditions, formulations }
    });
  } catch (error) {
    next(error);
  }
}

// Combos list
async function listCombos(req, res, next) {
  try {
    const combos = await prisma.combo.findMany({
      where: { isActive: true },
    });

    return res.status(200).json({
      success: true,
      data: combos
    });
  } catch (error) {
    next(error);
  }
}

// Get combo detail by slug
async function getComboDetail(req, res, next) {
  try {
    const { slug } = req.params;
    const combo = await prisma.combo.findUnique({ where: { slug } });
    if (!combo) {
      return res.status(404).json({ success: false, message: 'Combo not found.' });
    }

    // Resolve included variants details
    const included = JSON.parse(combo.includedProducts);
    const resolvedItems = [];

    for (const item of included) {
      const variant = await prisma.productVariant.findUnique({
        where: { id: item.variantId },
        include: { product: true }
      });
      if (variant) {
        resolvedItems.push({
          variant,
          quantity: item.quantity
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        ...combo,
        resolvedItems
      }
    });
  } catch (error) {
    next(error);
  }
}

// List doctors
async function listDoctors(req, res, next) {
  try {
    const doctors = await prisma.doctor.findMany();
    return res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    next(error);
  }
}

// Doctor profile detail
async function getDoctorDetail(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: { blogs: true }
    });

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }

    return res.status(200).json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}

// List Blogs
async function listBlogs(req, res, next) {
  try {
    const { category } = req.query;
    const where = { isPublished: true };
    if (category) where.category = category;

    const blogs = await prisma.blog.findMany({
      where,
      include: { authorDoctor: true },
      orderBy: { publishedAt: 'desc' }
    });

    return res.status(200).json({ success: true, data: blogs });
  } catch (error) {
    next(error);
  }
}

// Blog Detail
async function getBlogDetail(req, res, next) {
  try {
    const { slug } = req.params;
    const blog = await prisma.blog.findUnique({
      where: { slug },
      include: { authorDoctor: true }
    });

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog article not found.' });
    }

    // Resolve context products links
    let products = [];
    if (blog.relatedProductIds) {
      const ids = JSON.parse(blog.relatedProductIds);
      products = await prisma.product.findMany({
        where: { id: { in: ids }, isActive: true },
        include: { variants: true }
      });
    }

    return res.status(200).json({
      success: true,
      data: { blog, relatedProducts: products }
    });
  } catch (error) {
    next(error);
  }
}

// Testimonials
async function listTestimonials(req, res, next) {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { moderationStatus: 'APPROVED' },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ success: true, data: testimonials });
  } catch (error) {
    next(error);
  }
}

// Clinic branch locator list
async function listBranches(req, res, next) {
  try {
    const branches = await prisma.branch.findMany({
      where: { isActive: true }
    });
    return res.status(200).json({ success: true, data: branches });
  } catch (error) {
    next(error);
  }
}

// Doctor consultation appointment booking slot
async function bookConsultation(req, res, next) {
  try {
    const validation = bookingSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid slot details entered',
        errors: formatZodErrors(validation.error),
      });
    }

    const { doctorId, customerName, customerEmail, customerPhone, date, timeSlot, notes } = req.body;

    const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    // Check if slot already booked
    const existing = await prisma.consultation.findFirst({
      where: { doctorId, date, timeSlot, status: 'BOOKED' }
    });

    if (existing) {
      return res.status(409).json({ success: false, message: 'This consultation slot has already been reserved. Please pick another time.' });
    }

    const userId = req.user ? req.user.id : null;

    const consultation = await prisma.consultation.create({
      data: {
        doctorId,
        userId,
        customerName,
        customerEmail,
        customerPhone,
        date,
        timeSlot,
        notes,
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Consultation slot booked successfully!',
      data: consultation
    });
  } catch (error) {
    next(error);
  }
}

// User Consultation Appointments List
async function getMyConsultations(req, res, next) {
  try {
    const userId = req.user.id;
    const consultations = await prisma.consultation.findMany({
      where: {
        OR: [
          { userId },
          { customerEmail: req.user.email }
        ]
      },
      include: { doctor: true },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ success: true, data: consultations });
  } catch (error) {
    next(error);
  }
}

// Submit product review (requires protected endpoint check)
async function submitReview(req, res, next) {
  try {
    const { productId, rating, comment } = req.body;
    if (!productId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'ProductId, rating (1-5), and review comment are required.' });
    }

    const userId = req.user.id;
    const userName = req.user.name;

    // Check verified purchase (check if there is a delivered order containing this product)
    const orders = await prisma.order.findMany({
      where: {
        userId,
        status: 'DELIVERED',
        items: {
          some: {
            productVariant: {
              productId: parseInt(productId)
            }
          }
        }
      }
    });

    const isVerified = orders.length > 0;

    const review = await prisma.review.create({
      data: {
        productId: parseInt(productId),
        userId,
        userName,
        rating: parseInt(rating),
        comment,
        isVerifiedPurchase: isVerified,
        isApproved: false, // Moderated by default
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Review submitted. It will appear on the store once approved by our moderator.',
      data: review
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listProducts,
  getProductDetail,
  listCategories,
  listCombos,
  getComboDetail,
  listDoctors,
  getDoctorDetail,
  listBlogs,
  getBlogDetail,
  listTestimonials,
  listBranches,
  bookConsultation,
  getMyConsultations,
  submitReview,
};
