import app from "./src/app.js";
import env from "./src/config/env.js";
import { connectDB, disconnectDB } from "./src/config/db.js";
import logger from "./src/config/logger.js";
import { cleanupExpiredOnlineOrders } from "./src/services/order.service.js";

const ORDER_CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
const SHUTDOWN_TIMEOUT_MS = 10 * 1000;

let server = null;
let cleanupTimer = null;
let isShuttingDown = false;

process.on("uncaughtException", (err) => {
  logger.error("UNCAUGHT EXCEPTION. Shutting down...", err);
  process.exit(1);
});

async function startServer() {
  await connectDB();

  server = app.listen(env.port, () => {
    logger.info(`MarketFlow API running on http://localhost:${env.port}`);
    logger.info(`Environment: ${env.nodeEnv}`);
  });

  cleanupTimer = setInterval(async () => {
    try {
      const cleanedIds = await cleanupExpiredOnlineOrders();
      if (cleanedIds.length > 0) {
        logger.info(
          `Expired ${cleanedIds.length} unpaid online order(s) and restored stock.`,
        );
      }
    } catch (error) {
      logger.error("Automatic online order cleanup failed", error);
    }
  }, ORDER_CLEANUP_INTERVAL_MS);

  cleanupTimer.unref();
}

async function gracefulShutdown(signal) {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  logger.info(`${signal} received. Shutting down gracefully.`);

  if (cleanupTimer) {
    clearInterval(cleanupTimer);
  }

  const forceExitTimer = setTimeout(() => {
    logger.error("Graceful shutdown timed out. Forcing exit.");
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceExitTimer.unref();

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }
    await disconnectDB();
    logger.info("Process terminated cleanly.");
    process.exit(0);
  } catch (error) {
    logger.error("Error during graceful shutdown", error);
    process.exit(1);
  }
}

startServer().catch((err) => {
  logger.error("Server startup failed", err);
  process.exit(1);
});

process.on("unhandledRejection", (err) => {
  logger.error("UNHANDLED REJECTION. Shutting down...", err);

  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
