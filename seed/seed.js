require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');

// This script connects DIRECTLY to Mongo on port 27018 (same as config/db.js)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27018/ecommerce_db';

const categoriesData = [
  { name: 'Electronics', description: 'Phones, laptops, and gadgets' },
  { name: 'Clothing', description: 'Men and women apparel' },
  { name: 'Home & Kitchen', description: 'Appliances and home essentials' },
  { name: 'Books', description: 'Fiction, non-fiction, and educational books' },
];

const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Cleanup before seeding: remove existing data to avoid duplicates
    await Product.deleteMany();
    await Category.deleteMany();
    console.log('Old data cleared.');

    const categories = await Category.insertMany(categoriesData);
    console.log(`${categories.length} categories inserted.`);

    const productsData = [
      { name: 'Smartphone X', description: 'A powerful smartphone', price: 599.99, stock: 50, category: categories[0]._id },
      { name: 'Laptop Pro 15"', description: 'High performance laptop', price: 1299.99, stock: 25, category: categories[0]._id },
      { name: 'Wireless Headphones', description: 'Noise-cancelling headphones', price: 199.99, stock: 100, category: categories[0]._id },
      { name: "Men's T-Shirt", description: '100% cotton t-shirt', price: 19.99, stock: 200, category: categories[1]._id },
      { name: "Women's Jacket", description: 'Winter jacket', price: 89.99, stock: 60, category: categories[1]._id },
      { name: 'Coffee Maker', description: 'Automatic drip coffee maker', price: 49.99, stock: 40, category: categories[2]._id },
      { name: 'Blender', description: 'High-speed kitchen blender', price: 39.99, stock: 35, category: categories[2]._id },
      { name: 'Clean Code', description: 'A Handbook of Agile Software Craftsmanship', price: 29.99, stock: 75, category: categories[3]._id },
    ];

    const products = await Product.insertMany(productsData);
    console.log(`${products.length} products inserted.`);

    console.log('Seeding complete!');
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }
};

seedDB();
