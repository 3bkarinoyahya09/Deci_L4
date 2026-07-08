const Product = require('../models/Product');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middlewares/asyncHandler');

// @desc    Get all products with dynamic filtering (category, price range, search, pagination)
// @route   GET /api/products?category=&minPrice=&maxPrice=&search=&page=&limit=
exports.getProducts = asyncHandler(async (req, res, next) => {
  const { category, minPrice, maxPrice, search, page = 1, limit = 10 } = req.query;

  const filter = {};

  if (category) filter.category = category;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name').skip(skip).limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: products.length,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
    data: products,
  });
});

// @desc    Get single product by ID (populated with category details)
// @route   GET /api/products/:id
exports.getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id).populate('category', 'name description');
  if (!product) return next(new AppError('Product not found with this id', 404));
  res.status(200).json({ status: 'success', data: product });
});

// @desc    Create new product (validates that category exists first)
// @route   POST /api/products
exports.createProduct = asyncHandler(async (req, res, next) => {
  const { category } = req.body;

  const categoryExists = await Category.findById(category);
  if (!categoryExists) return next(new AppError('Category does not exist. Cannot create product.', 400));

  const product = await Product.create(req.body);
  res.status(201).json({ status: 'success', data: product });
});

// @desc    Update product
// @route   PUT /api/products/:id
exports.updateProduct = asyncHandler(async (req, res, next) => {
  if (req.body.category) {
    const categoryExists = await Category.findById(req.body.category);
    if (!categoryExists) return next(new AppError('Category does not exist. Cannot update product.', 400));
  }

  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) return next(new AppError('Product not found with this id', 404));
  res.status(200).json({ status: 'success', data: product });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return next(new AppError('Product not found with this id', 404));
  res.status(200).json({ status: 'success', data: {} });
});
