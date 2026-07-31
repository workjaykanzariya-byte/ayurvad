const express = require('express');
const {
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
  submitReview
} = require('../controllers/productController');
const { protect } = require('../middlewares/auth');

const router = express.Router();

// Middleware to extract user from token optionally if provided
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization || (req.cookies && req.cookies.accessToken)) {
    return protect(req, res, next);
  }
  next();
};

router.get('/products', listProducts);
router.get('/products/:slug', getProductDetail);
router.get('/categories', listCategories);
router.get('/combos', listCombos);
router.get('/combos/:slug', getComboDetail);
router.get('/doctors', listDoctors);
router.get('/doctors/:id', getDoctorDetail);
router.get('/blogs', listBlogs);
router.get('/blogs/:slug', getBlogDetail);
router.get('/testimonials', listTestimonials);
router.get('/branches', listBranches);

// Doctor Consultation Appointments
router.post('/consultations', optionalAuth, bookConsultation);
router.get('/consultations/my', protect, getMyConsultations);

// Reviews submission requires authentication
router.post('/reviews', protect, submitReview);

module.exports = router;
