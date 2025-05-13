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
const { requireSignin } = require("../common-middleware");
const { getYoutubeFeed } = require("../controllers/youtube-feed");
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

module.exports = router;
