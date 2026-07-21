import { buildApp } from "./app.js";
import { env } from "./config/env.js";
import { setupSocketIO } from "./plugins/socket.js";
import { redis, redisPub, redisSub } from "./config/redis.js";
import { pool } from "./db/index.js";

async function main() {
  const app = buildApp();

  // Socket.IO attaches to the same underlying HTTP server,
  // after fastify has bound to it, so both share one port
  setupSocketIO(app);

  await app.ready();

  await app.listen({ host: env.HOST, port: env.PORT });

  app.log.info(`Server is running at http://${env.HOST}:${env.PORT}`);
  app.log.info(`Swagger docs available at http://${env.HOST}:${env.PORT}/docs`);

  const shutdown = async (signal: string) => {
    app.log.info(`Received ${signal}. Closing server...`);
    try {
      await app.close();
      await pool.end();
      redis.disconnect();
      redisPub.disconnect();
      redisSub.disconnect();
      app.log.info("Server closed gracefully.");
      process.exit(0);
    } catch (error) {
      app.log.error("Error during shutdown");
      process.exit(1);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});
