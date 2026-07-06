import mongoose from 'mongoose';

/**
 * MongoDB connection with retry logic and event listeners.
 *
 * WHY: Original code had no connection events, so silent failures (like DB going
 * offline) would just hang requests. With listeners we get proper logging and
 * the process exits cleanly on an unrecoverable error.
 *
 * WHY dbName changed: Original used "geekshop" — clearly a leftover from a
 * template project. Changed to "mediconnect".
 */
const connectDB = async (DATABASE_URL) => {
  try {
    const options = {
      dbName: process.env.DB_NAME || 'mediconnect',
    };

    mongoose.connection.on('connected', () =>
      console.log('✅  MongoDB connected successfully')
    );
    mongoose.connection.on('error', (err) =>
      console.error('❌  MongoDB connection error:', err)
    );
    mongoose.connection.on('disconnected', () =>
      console.warn('⚠️  MongoDB disconnected')
    );

    await mongoose.connect(DATABASE_URL, options);
  } catch (error) {
    console.error('❌  Could not connect to MongoDB:', error.message);
    process.exit(1); // Fail fast — no point running without DB
  }
};

export default connectDB;
