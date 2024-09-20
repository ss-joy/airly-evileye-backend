const mongoose = require("mongoose");

const prayerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    price: {
      type: Number,
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    isGuest: {
      type: Boolean,
      default: false,
    },
    recipient: {
      type: String,
      default: null,
    },
    checkoutSessionID: {
      type: String,
      default: null,
    },
    paymentDone: {
      type: Boolean,
      default: false,
    },
    prayerDone: {
      type: Boolean,
      default: false,
    },
    gift: {
      type: Boolean,
      default: false,
    },
    giftName: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Prayer", prayerSchema);
