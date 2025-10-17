const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    content: {
      type: String,
      required: true,
      minlength: 10,
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    featuredImage: {
      type: String,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    published: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["draft", "published", "scheduled", "private"],
      default: "draft",
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
    views: {
      type: Number,
      default: 0,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    // SEO Fields
    seo: {
      metaTitle: {
        type: String,
        trim: true,
        maxlength: 60,
      },
      metaDescription: {
        type: String,
        trim: true,
        maxlength: 160,
      },
      metaKeywords: [
        {
          type: String,
          trim: true,
        },
      ],
      ogTitle: {
        type: String,
        trim: true,
        maxlength: 60,
      },
      ogDescription: {
        type: String,
        trim: true,
        maxlength: 160,
      },
      ogImage: {
        type: String,
        trim: true,
      },
      canonical: {
        type: String,
        trim: true,
      },
      noIndex: {
        type: Boolean,
        default: false,
      },
      noFollow: {
        type: Boolean,
        default: false,
      },
    },
  },
  { timestamps: true }
);

// Index for better search performance
blogSchema.index({ title: "text", content: "text", tags: "text" });

module.exports = mongoose.model("Blog", blogSchema);
