import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const mongoUrl = process.env.MONGO_URL;
    const dbName = process.env.DB_NAME;

    if (!mongoUrl || !dbName) {
      throw new Error('MONGO_URL and DB_NAME must be set in environment variables');
    }

    await mongoose.connect(mongoUrl, {
      dbName,
    });

    console.log(`MongoDB connected -> db: ${dbName}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await mongoose.connection.close();
};

export { connectDB, disconnectDB };
