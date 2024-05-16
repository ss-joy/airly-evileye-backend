const { check, validationResult } = require('express-validator');

exports.validateLoginRequest = [
    check('email')
    .isEmail()
    .withMessage('Valid Email is required'),
    check('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 character long')
];

exports.validateSignupRequest = [
    check('name')
    .notEmpty()
    .withMessage('Name is required'),
    check('email')
    .isEmail()
    .withMessage('Valid Email is required'),
    check('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 character long')
];

exports.validateUpdateUserRequest = [
    check('name')
    .notEmpty()
    .withMessage('Name is required'),
];

exports.validateOTPRequest = [
    check('otp')
    .notEmpty()
    .withMessage('OTP is required'),
];

exports.validateEmailChangeRequest = [
    check('email')
    .notEmpty()
    .withMessage('Email is required'),
];

exports.validatepasswordRequest = [
    check('newPassword')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 character long'),
    check('confirmPassword')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 character long')
];

exports.validateContactRequest = [
    check('name')
    .notEmpty()
    .withMessage('Name is required'),
    check('email')
    .isEmail()
    .withMessage('Valid Email is required'),
    check('message')
    .notEmpty()
    .withMessage('Message is required'),
];

exports.isRequestValidated = (req, res, next) => {
    const errors = validationResult(req);
    if(errors.array().length > 0){
        return res.status(400).json({ error: errors.array()[0].msg })
    }
    next();
}