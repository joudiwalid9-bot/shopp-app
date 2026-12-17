const mongoose = require('mongoose');

const config = require('./index');

async function connectDB() {
  mongoose.connection.on('connected', () => console.log('MongoDB connected'));
  mongoose.connection.on('error', (err) => console.error('MongoDB error:', err.message));

  await mongoose.connect(config.mongoUri);
}

module.exports = connectDB;
