const express = require('express');
const {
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
  bulkModerateReviews
} = require('../controllers/adminController');
const { protect, restrictTo } = require('../middlewares/auth');

const router = express.Router();

// Apply auth locks globally to all sub-routes
router.use(protect);

router.get('/admin/dashboard', restrictTo('SUPER_ADMIN', 'SUPPORT_AGENT'), getDashboardStats);

// Security & Password Change
router.put('/admin/change-password', changeAdminPassword);

// Admin Users Management (Super Admin only)
router.get('/admin/users', restrictTo('SUPER_ADMIN'), listAdmins);
router.post('/admin/users', restrictTo('SUPER_ADMIN'), createAdmin);
router.delete('/admin/users/:id', restrictTo('SUPER_ADMIN'), deleteAdmin);

// Doctor Panel & Consultation Bookings
router.get('/admin/doctors', listDoctors);
router.post('/admin/doctors', restrictTo('SUPER_ADMIN', 'CONTENT_EDITOR'), createDoctor);
router.delete('/admin/doctors/:id', restrictTo('SUPER_ADMIN'), deleteDoctor);

router.get('/admin/consultations', listConsultations);
router.put('/admin/consultations/:id/status', restrictTo('SUPER_ADMIN', 'SUPPORT_AGENT'), updateConsultationStatus);

// Blog Management
router.get('/admin/blogs', listBlogs);
router.post('/admin/blogs', restrictTo('SUPER_ADMIN', 'CONTENT_EDITOR'), createBlog);
router.put('/admin/blogs/:id', restrictTo('SUPER_ADMIN', 'CONTENT_EDITOR'), updateBlog);
router.delete('/admin/blogs/:id', restrictTo('SUPER_ADMIN', 'CONTENT_EDITOR'), deleteBlog);

// Catalog & Categories CRUD controls
router.get('/admin/categories', listCategories);
router.post('/admin/categories', restrictTo('SUPER_ADMIN', 'INVENTORY_MANAGER', 'CONTENT_EDITOR'), createCategory);
router.put('/admin/categories/:id', restrictTo('SUPER_ADMIN', 'INVENTORY_MANAGER', 'CONTENT_EDITOR'), updateCategory);
router.delete('/admin/categories/:id', restrictTo('SUPER_ADMIN'), deleteCategory);

router.post('/admin/products', restrictTo('SUPER_ADMIN', 'INVENTORY_MANAGER'), createProduct);
router.put('/admin/products/:id', restrictTo('SUPER_ADMIN', 'INVENTORY_MANAGER'), updateProduct);
router.delete('/admin/products/:id', restrictTo('SUPER_ADMIN'), deleteProduct);

// Sales controls
router.get('/admin/orders', restrictTo('SUPER_ADMIN', 'ORDER_MANAGER', 'SUPPORT_AGENT'), listAllOrders);
router.put('/admin/orders/:id/status', restrictTo('SUPER_ADMIN', 'ORDER_MANAGER'), updateOrderStatus);

// Customers
router.get('/admin/customers', restrictTo('SUPER_ADMIN', 'SUPPORT_AGENT'), listCustomers);

// Testimonials & Reviews
router.get('/admin/reviews', restrictTo('SUPER_ADMIN', 'CONTENT_EDITOR'), listAllReviews);
router.post('/admin/reviews/:id/moderate', restrictTo('SUPER_ADMIN', 'CONTENT_EDITOR'), moderateReview);

// Marketing Campaigns
router.post('/admin/coupons', restrictTo('SUPER_ADMIN', 'CONTENT_EDITOR'), createCoupon);

// Inventory
router.post('/admin/inventory/adjust', restrictTo('SUPER_ADMIN', 'INVENTORY_MANAGER'), adjustInventory);

// Audit Logging Trail
router.get('/admin/audit-log', restrictTo('SUPER_ADMIN'), listAuditLogs);

// Bulk Action Routes
router.post('/admin/products/bulk-delete', restrictTo('SUPER_ADMIN', 'INVENTORY_MANAGER'), bulkDeleteProducts);
router.post('/admin/categories/bulk-delete', restrictTo('SUPER_ADMIN'), bulkDeleteCategories);
router.post('/admin/blogs/bulk-delete', restrictTo('SUPER_ADMIN', 'CONTENT_EDITOR'), bulkDeleteBlogs);
router.post('/admin/doctors/bulk-delete', restrictTo('SUPER_ADMIN'), bulkDeleteDoctors);
router.post('/admin/orders/bulk-status', restrictTo('SUPER_ADMIN', 'ORDER_MANAGER'), bulkUpdateOrderStatus);
router.post('/admin/reviews/bulk-moderate', restrictTo('SUPER_ADMIN', 'CONTENT_EDITOR'), bulkModerateReviews);

module.exports = router;
