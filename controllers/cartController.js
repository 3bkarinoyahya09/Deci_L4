const Cart = require('../models/Cart');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middlewares/asyncHandler');

// @desc    Get the cart for a specific user (creates an empty one if none exists)
// @route   GET /api/cart/:userId
exports.getCart = asyncHandler(async (req, res, next) => {
  let cart = await Cart.findOne({ userId: req.params.userId }).populate('items.product', 'name price stock');
  if (!cart) {
    cart = await Cart.create({ userId: req.params.userId, items: [] });
  }
  res.status(200).json({ status: 'success', data: cart });
});

// @desc    Add an item to the cart (creates cart if it doesn't exist yet)
// @route   POST /api/cart/:userId/items
exports.addItemToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product) return next(new AppError('Product not found', 404));
  if (product.stock < quantity) return next(new AppError('Insufficient stock for this product', 400));

  let cart = await Cart.findOne({ userId: req.params.userId });
  if (!cart) {
    cart = await Cart.create({ userId: req.params.userId, items: [] });
  }

  const existingItem = cart.items.find((item) => item.product.toString() === productId);

  if (existingItem) {
    existingItem.quantity += Number(quantity);
  } else {
    cart.items.push({ product: productId, quantity, priceAtAdd: product.price });
  }

  await cart.save();
  res.status(200).json({ status: 'success', data: cart });
});

// @desc    Update quantity of a specific cart item
// @route   PUT /api/cart/:userId/items/:itemId
exports.updateCartItem = asyncHandler(async (req, res, next) => {
  const { quantity } = req.body;
  if (!quantity || quantity < 1) return next(new AppError('Quantity must be at least 1', 400));

  const cart = await Cart.findOne({ userId: req.params.userId });
  if (!cart) return next(new AppError('Cart not found', 404));

  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new AppError('Cart item not found', 404));

  item.quantity = quantity;
  await cart.save();
  res.status(200).json({ status: 'success', data: cart });
});

// @desc    Remove a specific item from the cart
// @route   DELETE /api/cart/:userId/items/:itemId
exports.removeCartItem = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ userId: req.params.userId });
  if (!cart) return next(new AppError('Cart not found', 404));

  cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
  await cart.save();
  res.status(200).json({ status: 'success', data: cart });
});

// @desc    Clear all items from the cart
// @route   DELETE /api/cart/:userId
exports.clearCart = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ userId: req.params.userId });
  if (!cart) return next(new AppError('Cart not found', 404));

  cart.items = [];
  await cart.save();
  res.status(200).json({ status: 'success', data: cart });
});
