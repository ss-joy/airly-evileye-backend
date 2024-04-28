const express = require("express");
const { login, signup, verifyOTP, logout, updateUser } = require("../controllers/auth");
const {
  updatePassword,
  resetPassword,
  generateResetPasswordLink,
  resetPasswordFromLink,
} = require("../controllers/password");
const { prayer } = require("../controllers/prayer");
const { getHistory } = require("../controllers/history");
const {
  validateSignupRequest,
  isRequestValidated,
  validateLoginRequest,
  validateOTPRequest,
  validateUpdateUserRequest,
  validateEmailChangeRequest,
  validateContactRequest,
} = require("../validators/auth");
const { changeEmail, verifyEmailOTP } = require("../controllers/emailChange");
const { contact } = require("../controllers/contact");
const router = express.Router();

router.post("/login", validateLoginRequest, isRequestValidated, login);
router.post("/signup", validateSignupRequest, isRequestValidated, signup);
router.post("/updateUser", validateUpdateUserRequest, isRequestValidated, updateUser);
router.post("/logout", logout);
router.post("/verify", validateOTPRequest, verifyOTP);

router.post("/changeEmail", validateEmailChangeRequest, changeEmail);
router.post("/verifyEmailOTP", validateOTPRequest, verifyEmailOTP);

router.post("/updatePassword", validateOTPRequest, updatePassword);
router.post("/resetPassword", validateOTPRequest, resetPassword);
router.post("/generateResetPasswordLink", generateResetPasswordLink);
router.post("/resetPasswordFromLink", resetPasswordFromLink);

router.post("/prayer", isRequestValidated, prayer);

router.post("/history", getHistory);

router.post("/contact", validateContactRequest, contact);

module.exports = router;
