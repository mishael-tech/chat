import type { FastifyInstance } from "fastify";
import { Server as SocketIOServer } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import { env } from "../config/env.js";

import { redisPub, redisSub } from "../config/redis.js";
import type { AccessTokenPayload } from "../types/types.js";

declare module "fastify" {
  interface FastifyInstance {
    io: SocketIOServer;
  }
}

/**
 * @see https://socket.io/docs/v4/server-installation
 * @see https://socket.io/docs/v4/client-installation
 * Socket.IO is attached tp the underlying HTTP server that fastify
 * creates, so it shares the same port. It must be called after app.listen()
 * (or after the server is available via app.server) because it needs access to the underlying HTTP server.
 */
export function setupSocketIO(app: FastifyInstance): SocketIOServer {
  const io = new SocketIOServer(app.server, {
    cors: {
      origin: env.CORS_ORIGIN,
      credentials: true,
    },
  });

  // Scale across multiple instances/processes using Redis adapter via Redis Pub/Sub
  io.adapter(createAdapter(redisPub, redisSub));

  // Middleware to authenticate socket connections using JWT
  // Using the same token issued by the REST API(sent as auth: {token: <JWT} from the client).
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;

    if (!token) {
      next(new Error("Authentication error: No token provided"));
      return;
    }

    try {
      const payload = app.jwt.verify<AccessTokenPayload>(token);
      socket.data.user = payload; // Store the user info in socket.data for later use
      next();
    } catch {
      next(new Error("Authentication error: Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.data.user as AccessTokenPayload;
    app.log.info(`User connected: ${user.email} (ID: ${user.sub})`);

    // Personal room so the server can target a specific user from anywhere
    socket.join(`user:${user.sub}`);

    socket.on("disconnect", (reason) => {
      app.log.info(
        `User disconnected: ${user.email} (ID: ${user.sub}), Reason: ${reason}`,
      );
    });
  });

  app.decorate("io", io); // Attach the Socket.IO server to the Fastify instance for global access

  return io;
}
