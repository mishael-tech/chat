import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";

import { env } from "./config/env.js";
import { loggerConfig } from "./config/logger.js";
import swaggerPlugin from "./plugins/swagger.js";
import jwtPlugin from "./plugins/jwt.js";
import { errorHandler } from "./utils/errorhandler.js";

import authRoutes from "./modules/auth/routes.js";

export function buildApp(): FastifyInstance {
  const app = Fastify({
    logger: loggerConfig,
    trustProxy: true,
  }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.setErrorHandler(errorHandler);
  app.register(cors, {
    origin: env.CORS_ORIGIN,
    credentials: true,
  });

  app.register(cookie, {
    secret: env.COOKIE_SECRET,
  });

  app.register(swaggerPlugin);
  app.register(jwtPlugin);

  app.register(authRoutes, { prefix: "/auth" });

  app.get("/health", { schema: { tags: ["system"] } }, async () => ({
    status: "ok",
    timestamp: new Date().toISOString(),
  }));

  return app;
}
