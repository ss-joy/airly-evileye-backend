const Blog = require("../models/blog");
const Category = require("../models/category");
const ErrorResponse = require("../utils/errorResponse");
const path = require("path");
const fs = require("fs");

// Helper function to generate slug
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// Helper function to extract image URLs from HTML content
const extractImageUrls = (htmlContent) => {
  if (!htmlContent) return [];

  const imageRegex = /<img[^>]+src="([^">]+)"/g;
  const urls = [];
  let match;

  while ((match = imageRegex.exec(htmlContent)) !== null) {
    urls.push(match[1]);
  }

  return urls;
};

// Helper function to extract filename from URL path
const extractFilename = (url) => {
  if (!url) return null;

  // Extract filename from URLs like "/uploads/blogs/filename.jpg" or "http://localhost:5000/uploads/blogs/filename.jpg"
  const match = url.match(/\/uploads\/blogs\/([^\/]+)$/);
  return match ? match[1] : null;
};

// Helper function to delete image file from disk
const deleteImageFile = (filename) => {
  if (!filename) return false;

  try {
    const filePath = path.join(__dirname, "../uploads/blogs", filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`Deleted image: ${filename}`);
      return true;
    }
  } catch (error) {
    console.error(`Error deleting image ${filename}:`, error.message);
  }

  return false;
};

// Helper function to clean up unused images from blog
const cleanupBlogImages = (blog) => {
  const imagesToDelete = [];

  // Extract images from content
  if (blog.content) {
    const contentImages = extractImageUrls(blog.content);
    contentImages.forEach(url => {
      const filename = extractFilename(url);
      if (filename) {
        imagesToDelete.push(filename);
      }
    });
  }

  // Add featured image
  if (blog.featuredImage) {
    const featuredFilename = extractFilename(blog.featuredImage);
    if (featuredFilename) {
      imagesToDelete.push(featuredFilename);
    }
  }

  // Add SEO og:image
  if (blog.seo && blog.seo.ogImage) {
    const ogFilename = extractFilename(blog.seo.ogImage);
    if (ogFilename) {
      imagesToDelete.push(ogFilename);
    }
  }

  // Delete all images
  imagesToDelete.forEach(filename => deleteImageFile(filename));

  return imagesToDelete.length;
};

// Create a new blog post (Admin only)
exports.createBlog = async (req, res) => {
  try {
    const {
      title,
      slug: customSlug,
      content,
      excerpt,
      featuredImage,
      category,
      published,
      status,
      scheduledAt,
      tags,
      seo,
    } = req.body;

    // Check if category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ message: "Category not found" });
    }

    // Validate scheduling
    if (status === "scheduled") {
      if (!scheduledAt) {
        return res.status(400).json({ message: "scheduledAt is required for scheduled posts" });
      }
      const scheduledDate = new Date(scheduledAt);
      if (scheduledDate <= new Date()) {
        return res.status(400).json({ message: "scheduledAt must be a future date" });
      }
    }

    // Handle slug - use custom slug if provided, otherwise generate from title
    let slug;
    if (customSlug) {
      // Admin provided custom slug - sanitize it
      slug = generateSlug(customSlug);

      // Check if custom slug already exists
      const slugExists = await Blog.findOne({ slug });
      if (slugExists) {
        return res.status(400).json({
          message: "Slug already exists. Please choose a different slug."
        });
      }
    } else {
      // Auto-generate slug from title
      slug = generateSlug(title);

      // Check if slug already exists, if yes append a number
      let slugExists = await Blog.findOne({ slug });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(title)}-${counter}`;
        slugExists = await Blog.findOne({ slug });
        counter++;
      }
    }

    // Determine status and published flag
    let finalStatus = status || "draft";
    let isPublished = published || false;

    if (finalStatus === "published") {
      isPublished = true;
    } else if (finalStatus === "scheduled" || finalStatus === "draft" || finalStatus === "private") {
      isPublished = false;
    }

    const blog = new Blog({
      title,
      slug,
      content,
      excerpt: excerpt || content.substring(0, 200),
      featuredImage,
      category,
      author: req.user._id,
      published: isPublished,
      status: finalStatus,
      scheduledAt: status === "scheduled" ? scheduledAt : null,
      tags: tags || [],
      seo: seo || {},
    });

    await blog.save();

    // Populate author and category details
    await blog.populate("author", "name email");
    await blog.populate("category", "name slug");

    res.status(201).json({
      message: "Blog post created successfully",
      blog,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all blog posts (Public - only published, Admin - all)
exports.getAllBlogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      search,
      published,
      status,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    const query = {};

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by published status
    if (published !== undefined) {
      query.published = published === "true";
    }

    // Search in title, content, and tags
    if (search) {
      query.$text = { $search: search };
    }

    const sortOrder = order === "asc" ? 1 : -1;
    const skip = (page - 1) * limit;

    const blogs = await Blog.find(query)
      .populate("author", "name email")
      .populate("category", "name slug")
      .sort({ [sortBy]: sortOrder })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Blog.countDocuments(query);

    res.status(200).json({
      blogs,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single blog by slug (Public)
exports.getBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const blog = await Blog.findOne({ slug })
      .populate("author", "name email")
      .populate("category", "name slug");

    if (!blog) {
      return res.status(404).json({ message: "Blog post not found" });
    }

    // Check if blog is published or scheduled (and past scheduled date)
    if (blog.status === "private") {
      return res.status(403).json({ message: "This blog post is private" });
    }

    if (blog.status === "scheduled" && new Date(blog.scheduledAt) > new Date()) {
      return res.status(403).json({ message: "This blog post is not yet available" });
    }

    if (blog.status === "draft") {
      return res.status(403).json({ message: "This blog post is not published yet" });
    }

    // Increment views
    blog.views += 1;
    await blog.save();

    res.status(200).json({ blog });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single blog by ID (Admin)
exports.getBlogById = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id)
      .populate("author", "name email")
      .populate("category", "name slug");

    if (!blog) {
      return res.status(404).json({ message: "Blog post not found" });
    }

    res.status(200).json({ blog });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update blog post (Admin only)
exports.updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug: customSlug,
      content,
      excerpt,
      featuredImage,
      category,
      published,
      status,
      scheduledAt,
      tags,
      seo,
    } = req.body;

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({ message: "Blog post not found" });
    }

    // Track old images before update
    const oldContentImages = extractImageUrls(blog.content || "");
    const oldFeaturedImage = blog.featuredImage;
    const oldOgImage = blog.seo?.ogImage;

    // Check if category exists if updating category
    if (category && category !== blog.category.toString()) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({ message: "Category not found" });
      }
    }

    // Validate scheduling
    if (status === "scheduled") {
      if (!scheduledAt) {
        return res.status(400).json({ message: "scheduledAt is required for scheduled posts" });
      }
      const scheduledDate = new Date(scheduledAt);
      if (scheduledDate <= new Date()) {
        return res.status(400).json({ message: "scheduledAt must be a future date" });
      }
    }

    // Handle slug update
    if (customSlug !== undefined) {
      // Admin wants to set a custom slug
      const newSlug = generateSlug(customSlug);

      // Check if the new slug is different from current slug
      if (newSlug !== blog.slug) {
        // Check if new slug already exists
        const slugExists = await Blog.findOne({ slug: newSlug, _id: { $ne: id } });
        if (slugExists) {
          return res.status(400).json({
            message: "Slug already exists. Please choose a different slug."
          });
        }
        blog.slug = newSlug;
      }
    } else if (title && title !== blog.title) {
      // Title changed but no custom slug provided - auto-generate from new title
      let slug = generateSlug(title);
      let slugExists = await Blog.findOne({ slug, _id: { $ne: id } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(title)}-${counter}`;
        slugExists = await Blog.findOne({ slug, _id: { $ne: id } });
        counter++;
      }
      blog.slug = slug;
    }

    // Update fields
    if (title) blog.title = title;
    if (content) blog.content = content;
    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (featuredImage !== undefined) blog.featuredImage = featuredImage;
    if (category) blog.category = category;
    if (tags) blog.tags = tags;

    // Update status and published flag
    if (status) {
      blog.status = status;
      if (status === "published") {
        blog.published = true;
      } else if (status === "scheduled" || status === "draft" || status === "private") {
        blog.published = false;
      }
    }

    if (published !== undefined) {
      blog.published = published;
      if (published === true && !status) {
        blog.status = "published";
      }
    }

    if (scheduledAt !== undefined) {
      blog.scheduledAt = scheduledAt;
    }

    // Update SEO fields
    if (seo !== undefined) {
      blog.seo = { ...blog.seo, ...seo };
    }

    await blog.save();

    // Clean up removed images
    const newContentImages = extractImageUrls(blog.content || "");
    const newFeaturedImage = blog.featuredImage;
    const newOgImage = blog.seo?.ogImage;

    const imagesToDelete = [];

    // Check content images
    oldContentImages.forEach(oldUrl => {
      if (!newContentImages.includes(oldUrl)) {
        const filename = extractFilename(oldUrl);
        if (filename) imagesToDelete.push(filename);
      }
    });

    // Check featured image
    if (oldFeaturedImage && oldFeaturedImage !== newFeaturedImage) {
      const filename = extractFilename(oldFeaturedImage);
      if (filename) imagesToDelete.push(filename);
    }

    // Check OG image
    if (oldOgImage && oldOgImage !== newOgImage) {
      const filename = extractFilename(oldOgImage);
      if (filename) imagesToDelete.push(filename);
    }

    // Delete removed images
    let deletedCount = 0;
    imagesToDelete.forEach(filename => {
      if (deleteImageFile(filename)) {
        deletedCount++;
      }
    });

    // Populate author and category details
    await blog.populate("author", "name email");
    await blog.populate("category", "name slug");

    res.status(200).json({
      message: "Blog post updated successfully",
      blog,
      deletedImages: deletedCount > 0 ? deletedCount : undefined,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete blog post (Admin only)
exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({ message: "Blog post not found" });
    }

    // Clean up all images associated with this blog
    const deletedImagesCount = cleanupBlogImages(blog);

    await Blog.findByIdAndDelete(id);

    res.status(200).json({
      message: "Blog post deleted successfully",
      deletedImages: deletedImagesCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get blogs by category slug (Public)
exports.getBlogsByCategory = async (req, res) => {
  try {
    const { slug } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const category = await Category.findOne({ slug });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const skip = (page - 1) * limit;

    const blogs = await Blog.find({
      category: category._id,
      status: "published",
      published: true,
    })
      .populate("author", "name email")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Blog.countDocuments({
      category: category._id,
      status: "published",
      published: true,
    });

    res.status(200).json({
      category,
      blogs,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Toggle publish status (Admin only)
exports.togglePublish = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({ message: "Blog post not found" });
    }

    blog.published = !blog.published;
    blog.status = blog.published ? "published" : "draft";
    await blog.save();

    res.status(200).json({
      message: `Blog post ${blog.published ? "published" : "unpublished"} successfully`,
      blog,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Process scheduled posts (Run this via cron job or manually)
exports.processScheduledPosts = async (req, res) => {
  try {
    const now = new Date();

    // Find all scheduled posts whose scheduledAt time has passed
    const scheduledPosts = await Blog.find({
      status: "scheduled",
      scheduledAt: { $lte: now },
    });

    if (scheduledPosts.length === 0) {
      return res.status(200).json({
        message: "No scheduled posts to process",
        count: 0,
      });
    }

    // Update all scheduled posts to published
    const updatePromises = scheduledPosts.map(async (post) => {
      post.status = "published";
      post.published = true;
      return post.save();
    });

    await Promise.all(updatePromises);

    res.status(200).json({
      message: `Successfully published ${scheduledPosts.length} scheduled post(s)`,
      count: scheduledPosts.length,
      posts: scheduledPosts.map((p) => ({ _id: p._id, title: p.title, slug: p.slug })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get scheduled posts (Admin only)
exports.getScheduledPosts = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const scheduledPosts = await Blog.find({ status: "scheduled" })
      .populate("author", "name email")
      .populate("category", "name slug")
      .sort({ scheduledAt: 1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Blog.countDocuments({ status: "scheduled" });

    res.status(200).json({
      scheduledPosts,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get private posts (Admin only)
exports.getPrivatePosts = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const privatePosts = await Blog.find({ status: "private" })
      .populate("author", "name email")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Blog.countDocuments({ status: "private" });

    res.status(200).json({
      privatePosts,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
