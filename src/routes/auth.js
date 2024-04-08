const express = require('express');
const { login, signup } = require('../controllers/auth');
const { validateSignupRequest, isRequestValidated, validateLoginRequest } = require('../validators/auth');
const router = express.Router();

router.post('/login',validateLoginRequest, isRequestValidated, login);
router.post('/signup',validateSignupRequest, isRequestValidated, signup);

module.exports = router;