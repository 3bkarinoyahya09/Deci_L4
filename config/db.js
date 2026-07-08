const mongoose = require('mongoose');

// IMPORTANT: MongoDB runs locally on port 27018 (NOT the default 27017),
// because port 27017 on this machine is already used by another service.
// Start your local mongod with: mongod --port 27018 --dbpath <your-db-path>
const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27018/ecommerce_db';
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
