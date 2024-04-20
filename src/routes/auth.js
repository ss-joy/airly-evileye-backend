const express = require("express");
const { login, signup, verifyOTP } = require("../controllers/auth");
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
} = require("../validators/auth");
const router = express.Router();

router.post("/login", validateLoginRequest, isRequestValidated, login);
router.post("/signup", validateSignupRequest, isRequestValidated, signup);
router.post("/verify", validateOTPRequest, verifyOTP);

router.post("/updatePassword", validateOTPRequest, updatePassword);
router.post("/resetPassword", validateOTPRequest, resetPassword);
router.post("/generateResetPasswordLink", generateResetPasswordLink);
router.post("/resetPasswordFromLink", resetPasswordFromLink);

router.post("/prayer", isRequestValidated, prayer);

router.get("/history", getHistory);

module.exports = router;
