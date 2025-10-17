const express = require("express");
const {
  login,
  signup,
  verifyOTP,
  logout,
  updateUser,
  otpResend,
} = require("../controllers/auth");
const {
  updatePassword,
  resetPassword,
  generateResetPasswordLink,
  resetPasswordFromLink,
} = require("../controllers/password");
const {
  prayer,
  paymentCheckout,
  validateCoupon,
  verifyCheckoutSession,
  recitePrayer,
} = require("../controllers/prayer");
const { getHistory } = require("../controllers/history");
const {
  validateSignupRequest,
  isRequestValidated,
  validateLoginRequest,
  validateOTPRequest,
  validateUpdateUserRequest,
  validateEmailChangeRequest,
  validateContactRequest,
  validatepasswordRequest,
} = require("../validators/auth");
const { changeEmail, verifyEmailOTP } = require("../controllers/emailChange");
const { contact } = require("../controllers/contact");
const { requireSignin, adminMiddleware } = require("../common-middleware");
const { getYoutubeFeed } = require("../controllers/youtube-feed");
const {
  createBlog,
  getAllBlogs,
  getBlogBySlug,
  getBlogById,
  updateBlog,
  deleteBlog,
  getBlogsByCategory,
  togglePublish,
  processScheduledPosts,
  getScheduledPosts,
  getPrivatePosts,
} = require("../controllers/blog");
const {
  createCategory,
  getAllCategories,
  getCategoryBySlug,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../controllers/category");
const {
  validateBlogRequest,
  validateCategoryRequest,
  isRequestValidated: isBlogRequestValidated,
} = require("../validators/blog");
const {
  uploadImage,
  uploadMultipleImages,
  deleteImage,
} = require("../controllers/upload");
const upload = require("../common-middleware/upload");
const router = express.Router();

router.post("/login", validateLoginRequest, isRequestValidated, login);
router.post("/signup", validateSignupRequest, isRequestValidated, signup);
router.post(
  "/updateUser",
  validateUpdateUserRequest,
  requireSignin,
  isRequestValidated,
  updateUser
);
router.post("/logout", logout);
router.post("/verify", validateOTPRequest, verifyOTP);
router.post("/otpResend", otpResend);

router.post(
  "/changeEmail",
  validateEmailChangeRequest,
  requireSignin,
  changeEmail
);
router.post("/verifyEmailOTP", validateOTPRequest, verifyEmailOTP);

router.post(
  "/updatePassword",
  validatepasswordRequest,
  requireSignin,
  updatePassword
);
router.post("/resetPassword", validateOTPRequest, resetPassword);
router.post("/generateResetPasswordLink", generateResetPasswordLink);
router.post("/resetPasswordFromLink", resetPasswordFromLink);

router.post("/history", requireSignin, getHistory);

router.post("/contact", validateContactRequest, contact);

router.post("/prayer", isRequestValidated, prayer);

router.post("/validateCoupon", validateCoupon);
router.post("/paymentCheckout", paymentCheckout);
router.post("/verifyCheckoutSession", verifyCheckoutSession);
router.post("/recitePrayer", recitePrayer);

router.get("/youtube-feed", getYoutubeFeed);

// ============================================
// IMAGE UPLOAD ROUTES
// ============================================

// Public upload (for editor images)
router.post("/upload/image", upload.single("image"), uploadImage);

// Multiple images upload
router.post("/upload/images", upload.array("images", 10), uploadMultipleImages);

// Delete image (admin only)
router.delete("/upload/image/:filename", requireSignin, adminMiddleware, deleteImage);

// ============================================
// CATEGORY ROUTES
// ============================================

// Public routes
router.get("/categories", getAllCategories);
router.get("/category/slug/:slug", getCategoryBySlug);

// Admin only routes
router.post(
  "/category",
  requireSignin,
  adminMiddleware,
  validateCategoryRequest,
  isBlogRequestValidated,
  createCategory
);
router.get("/category/:id", requireSignin, adminMiddleware, getCategoryById);
router.put(
  "/category/:id",
  requireSignin,
  adminMiddleware,
  validateCategoryRequest,
  isBlogRequestValidated,
  updateCategory
);
router.delete("/category/:id", requireSignin, adminMiddleware, deleteCategory);

// ============================================
// BLOG ROUTES
// ============================================

// Public routes
router.get("/blogs", getAllBlogs);
router.get("/blog/slug/:slug", getBlogBySlug);
router.get("/blogs/category/:slug", getBlogsByCategory);

// Admin only routes
router.post(
  "/blog",
  requireSignin,
  adminMiddleware,
  validateBlogRequest,
  isBlogRequestValidated,
  createBlog
);
router.get("/blog/:id", requireSignin, adminMiddleware, getBlogById);
router.put(
  "/blog/:id",
  requireSignin,
  adminMiddleware,
  validateBlogRequest,
  isBlogRequestValidated,
  updateBlog
);
router.delete("/blog/:id", requireSignin, adminMiddleware, deleteBlog);
router.patch("/blog/:id/publish", requireSignin, adminMiddleware, togglePublish);

// Scheduling and Private routes (Admin only)
router.get("/blogs/scheduled", requireSignin, adminMiddleware, getScheduledPosts);
router.get("/blogs/private", requireSignin, adminMiddleware, getPrivatePosts);
router.post("/blogs/process-scheduled", requireSignin, adminMiddleware, processScheduledPosts);

module.exports = router;
