import type { LoggerOptions } from "pino";
import { env } from "./env.js";

const redact = {
  paths: [
    "req.headers.authorization",
    "req.headers.cookie",
    "*.password",
    "*.token",
    "*.accessToken",
    "*.refreshToken",
  ],
  censor: "[REDACTED]",
};

export const loggerConfig: LoggerOptions =
  env.NODE_ENV === "development"
    ? {
        level: env.LOG_LEVEL,
        redact,
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "HH:MM:ss",
            ignore: "pid,hostname",
          },
        },
      }
    : {
        level: env.LOG_LEVEL,
        redact,
      };