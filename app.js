const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const { errorHandler, notFound } = require('./middlewares/errorHandler');

const app = express();

// ---------- Middleware Pipeline ----------
app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ---------- Health check ----------
app.get('/', (req, res) => {
  res.status(200).json({ status: 'success', message: 'E-commerce API is running' });
});

// ---------- Routes ----------
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// ---------- 404 + Central Error Handler (must be last) ----------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
