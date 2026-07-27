import type { FastifyInstance } from "fastify";
import { AuthRepository } from "./repository.js";
import { AuthService } from "./service.js";
import { AuthController } from "./controller.js";
import {registerSchema, loginSchema, refreshSchema} from "./validator.js";
import {db} from "../../db/index.js";
import {redis} from "../../config/redis.js";

const userResponseSchema = {
    type: "object",
    properties: {
        id: { type: "string" },
        email: { type: "string" },
        fullName: { type: "string" },
        role: {type: "string"},
        isActive: { type: "boolean" },
        createdAt: { type: "string" },
        updatedAt: { type: "string" },
    },
};

const authResponseSchema = {
    type: "object",
    properties: {
        user: userResponseSchema,
        accessToken: { type: "string" },
    },
};

export default async function authRoutes(app: FastifyInstance){
    const repository = new AuthRepository(db);
    const service = new AuthService(repository, redis, app);
    const controller = new AuthController(service);
    app.post("/register", { schema: { tags: ["auth"], summary: "Register a new user", body: registerSchema, response: {201: authResponseSchema} } }, controller.register);

    app.post("/login", { schema: { tags: ["auth"], summary: "Login with email and password", body: loginSchema, response: {200: authResponseSchema} } }, controller.login);

    app.post("/refresh", { schema: { tags: ["auth"], summary: "Rotate an access/refresh token pair", body: refreshSchema.partial(), response: {200: authResponseSchema} } }, controller.refresh);

    app.post("/logout", { schema: { tags: ["auth"], summary: "Logout and revoke the current refresh token", body: refreshSchema } }, controller.logout);

    app.get("/me", {preHandler: [app.authenticate], schema: { tags: ["auth"], summary: "Get the currently authenticated user", security: [{ bearerAuth: [] }] }}, controller.me);
}
