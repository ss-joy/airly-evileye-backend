const mongoose = require("mongoose");

const historySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    items: [
      {
        prayerId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Prayer",
        },
        payablePrice: {
          type: Number,
          required: true,
        },
      },
    ],
    invoice: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("History", historySchema);
