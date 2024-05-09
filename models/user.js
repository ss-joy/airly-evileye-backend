const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      min: 3,
      max: 20,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
    },
    hash_password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
    },
    otp: {
      type: String,
      default: null,
      select: false,
    },
    otpExpire: {
      type: Date,
      default: null,
    },
    otpVerified: {
      type: Boolean,
      default: false,
    },
    otpEmailVerified: {
      type: Boolean,
      default: false,
    },
    resetToken: {
      type: String,
      default: null,
    },
    resetTokenExpiryDate: {
      type: String,
      default: null,
    },
    checkoutSessionID: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.methods = {
  authenticate: async function (password) {
    return await bcrypt.compare(password, this.hash_password);
  },
  matchPasswords: async function (password) {
    return await bcrypt.compare(password, this.password);
  },
};

module.exports = mongoose.model("User", userSchema);
