import mongoose from "mongoose";
import logger from "./logger.js";
import env from "./env.js";

function buildMongoOptions() {
  const options = {};

  if (env.mongo.tlsCAFile) {
    options.tls = true;
    options.tlsCAFile = env.mongo.tlsCAFile;
  }

  if (!env.mongo.retryWrites) {
    options.retryWrites = false;
  }

  return options;
}

async function connectDB() {
  try {
    const connection = await mongoose.connect(env.mongo.uri, buildMongoOptions());
    logger.info(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    logger.error("MongoDB connection failed", error.message);
    process.exit(1);
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  logger.info("MongoDB disconnected");
}

export { connectDB, disconnectDB };
