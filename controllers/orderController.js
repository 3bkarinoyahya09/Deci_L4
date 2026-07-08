const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middlewares/asyncHandler');

// @desc    Checkout: convert the user's cart into an order
//          - verifies stock for every item
//          - decrements product stock
//          - snapshots product name/price at time of order
//          - clears the cart afterwards
// @route   POST /api/orders
exports.createOrder = asyncHandler(async (req, res, next) => {
  const { userId, shippingAddress } = req.body;

  const cart = await Cart.findOne({ userId }).populate('items.product');
  if (!cart || cart.items.length === 0) return next(new AppError('Cart is empty. Cannot place an order.', 400));

  // Verify stock availability for every item before committing anything
  for (const item of cart.items) {
    if (!item.product) return next(new AppError('One of the products in your cart no longer exists', 400));
    if (item.product.stock < item.quantity) {
      return next(new AppError(`Insufficient stock for "${item.product.name}"`, 400));
    }
  }

  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    quantity: item.quantity,
    price: item.priceAtAdd,
  }));

  const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const order = await Order.create({
    userId,
    items: orderItems,
    totalAmount,
    shippingAddress,
  });

  // Decrement stock for each purchased product
  await Promise.all(
    cart.items.map((item) =>
      Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } })
    )
  );

  // Clear the cart after successful checkout
  cart.items = [];
  await cart.save();

  res.status(201).json({ status: 'success', data: order });
});

// @desc    Get all orders (optionally filter by userId via query)
// @route   GET /api/orders?userId=
exports.getOrders = asyncHandler(async (req, res, next) => {
  const filter = {};
  if (req.query.userId) filter.userId = req.query.userId;

  const orders = await Order.find(filter).sort('-createdAt');
  res.status(200).json({ status: 'success', results: orders.length, data: orders });
});

// @desc    Get a single order by ID
// @route   GET /api/orders/:id
exports.getOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found with this id', 404));
  res.status(200).json({ status: 'success', data: order });
});

// @desc    Update order status (e.g. pending -> processing -> shipped -> delivered)
// @route   PATCH /api/orders/:id/status
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return next(new AppError(`Status must be one of: ${validStatuses.join(', ')}`, 400));
  }

  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!order) return next(new AppError('Order not found with this id', 404));

  res.status(200).json({ status: 'success', data: order });
});
