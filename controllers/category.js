const Category = require("../models/category");
const Blog = require("../models/blog");

// Helper function to generate slug
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// Create a new category (Admin only)
exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Generate slug from name
    let slug = generateSlug(name);

    // Check if slug already exists
    let slugExists = await Category.findOne({ slug });
    let counter = 1;
    while (slugExists) {
      slug = `${generateSlug(name)}-${counter}`;
      slugExists = await Category.findOne({ slug });
      counter++;
    }

    const category = new Category({
      name,
      slug,
      description,
      createdBy: req.user._id,
    });

    await category.save();

    await category.populate("createdBy", "name email");

    res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Category name already exists" });
    }
    res.status(500).json({ message: error.message });
  }
};

// Get all categories (Public)
exports.getAllCategories = async (req, res) => {
  try {
    const { page = 1, limit = 20, sortBy = "createdAt", order = "desc" } = req.query;

    const sortOrder = order === "asc" ? 1 : -1;
    const skip = (page - 1) * limit;

    const categories = await Category.find()
      .populate("createdBy", "name email")
      .sort({ [sortBy]: sortOrder })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Category.countDocuments();

    // Get blog count for each category
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const blogCount = await Blog.countDocuments({
          category: category._id,
          published: true,
        });
        return {
          ...category.toObject(),
          blogCount,
        };
      })
    );

    res.status(200).json({
      categories: categoriesWithCount,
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

// Get single category by slug (Public)
exports.getCategoryBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const category = await Category.findOne({ slug }).populate("createdBy", "name email");

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    // Get blog count for this category
    const blogCount = await Blog.countDocuments({
      category: category._id,
      published: true,
    });

    res.status(200).json({
      category: {
        ...category.toObject(),
        blogCount,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single category by ID (Admin)
exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id).populate("createdBy", "name email");

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    // Get blog count for this category
    const blogCount = await Blog.countDocuments({ category: category._id });

    res.status(200).json({
      category: {
        ...category.toObject(),
        blogCount,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update category (Admin only)
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    // Update slug if name changes
    if (name && name !== category.name) {
      let slug = generateSlug(name);
      let slugExists = await Category.findOne({ slug, _id: { $ne: id } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(name)}-${counter}`;
        slugExists = await Category.findOne({ slug, _id: { $ne: id } });
        counter++;
      }
      category.slug = slug;
      category.name = name;
    }

    if (description !== undefined) category.description = description;

    await category.save();

    await category.populate("createdBy", "name email");

    res.status(200).json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Category name already exists" });
    }
    res.status(500).json({ message: error.message });
  }
};

// Delete category (Admin only)
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    // Check if category has blogs
    const blogCount = await Blog.countDocuments({ category: id });

    if (blogCount > 0) {
      return res.status(400).json({
        message: `Cannot delete category. It has ${blogCount} blog post(s) associated with it.`,
      });
    }

    await Category.findByIdAndDelete(id);

    res.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
