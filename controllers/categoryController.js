const Category = require('../models/Category');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middlewares/asyncHandler');

// @desc    Get all categories
// @route   GET /api/categories
exports.getCategories = asyncHandler(async (req, res, next) => {
  const categories = await Category.find();
  res.status(200).json({ status: 'success', results: categories.length, data: categories });
});

// @desc    Get single category by ID
// @route   GET /api/categories/:id
exports.getCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(new AppError('Category not found with this id', 404));
  res.status(200).json({ status: 'success', data: category });
});

// @desc    Create new category
// @route   POST /api/categories
exports.createCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.create(req.body);
  res.status(201).json({ status: 'success', data: category });
});

// @desc    Update category
// @route   PUT /api/categories/:id
exports.updateCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) return next(new AppError('Category not found with this id', 404));
  res.status(200).json({ status: 'success', data: category });
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
exports.deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return next(new AppError('Category not found with this id', 404));
  res.status(200).json({ status: 'success', data: {} });
});
