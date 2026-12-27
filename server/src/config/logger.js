import winston from "winston";

import env from "./env.js";

const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.printf((info) => {
    return `${info.timestamp} [${info.level.toUpperCase()}]: ${info.message}${
      info.stack ? `\n${info.stack}` : ""
    }`;
  }),
);

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  logFormat,
);

const transports = [
  new winston.transports.Console({
    format: consoleFormat,
  }),
];

const logger = winston.createLogger({
  level: env.isProduction ? "info" : "debug",
  transports,
  exitOnError: false,
});

export default logger;
