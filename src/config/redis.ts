import { Redis } from "ioredis";
import { env } from "./env.js";

// Primary Redis client: general caching, session/refresh-token storage
export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  lazyConnect: false,
});

// Create separate Redis clients for publishing and subscribing
// This is important because a Redis client that is subscribed to channels cannot be used for other commands
export const redisPub = new Redis(env.REDIS_URL);
export const redisSub = redisPub.duplicate(); // Duplicate the publisher client for subscribing

redis.on("error", (err: Error) => {
  console.error("[Redis] client error:", err);
});
