import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let isMemoryServer = false;

export const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/stylestore';

  try {
    // Attempt connecting to configured MONGO_URI with 3s timeout
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`[Database] MongoDB Connected to: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err: any) {
    console.warn(`[Database] Could not connect to primary MongoDB at ${mongoUri} (${err.message}).`);
    console.log(`[Database] Initializing automated MongoDB Memory Server fallback for local environment...`);

    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create({
        instance: {
          dbName: 'stylestore',
        },
      });
      const memoryUri = mongod.getUri();
      await mongoose.connect(memoryUri);
      isMemoryServer = true;
      console.log(`[Database] Connected to in-memory MongoDB at: ${memoryUri}`);
    } catch (memErr: any) {
      console.error(`[Database] Failed to connect to memory server:`, memErr);
      process.exit(1);
    }
  }
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
};
