import type { FastifyReply, FastifyRequest } from "fastify";
import { env } from "../../config/env.js";
import type { AuthService } from "./service.js";
import type { LoginInput, RegisterInput } from "./types.js";
import { request } from "node:http";

const REFRESH_COOKIE_NAME = "refresh_token";

function setRefreshCookie(reply: FastifyReply, token: string): void {
  reply.setCookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 60 * 60 * 24 * 30,
  });
}

function clearRefreshCookie(reply: FastifyReply): void {
  reply.clearCookie(REFRESH_COOKIE_NAME, {
    path: "/api/auth",
  });
}

export class AuthController {
  constructor(private authService: AuthService) {}

  register = async (
    request: FastifyRequest<{ Body: RegisterInput }>,
    reply: FastifyReply,
  ): Promise<void> => {
    const result = await this.authService.register(request.body);
    setRefreshCookie(reply, result.tokens.refreshToken);

    reply
      .status(201)
      .send({ user: result.user, accessToken: result.tokens.accessToken });
  };

  login = async (
    request: FastifyRequest<{ Body: LoginInput }>,
    reply: FastifyReply,
  ): Promise<void> => {
    const result = await this.authService.login(request.body);
    setRefreshCookie(reply, result.tokens.refreshToken);

    reply
      .status(200)
      .send({ user: result.user, accessToken: result.tokens.accessToken });
  };

  refresh = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> => {
    const token = request.cookies[REFRESH_COOKIE_NAME];

    if (!token) {
      reply.status(401).send({
        error: { code: "UNAUTHORIZED", message: "No refresh token provided" },
      });
      return;
    }
    const result = await this.authService.refresh(token);
    setRefreshCookie(reply, result.tokens.refreshToken);

    reply
      .status(200)
      .send({ user: result.user, accessToken: result.tokens.accessToken });
  };

  logout = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> => {
    const token = request.cookies[REFRESH_COOKIE_NAME];
    if (token) {
      await this.authService.logout(token);
    }

    clearRefreshCookie(reply);
    reply.status(200).send();
  };

  me = async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    reply.status(200).send({ user: request.user });
  };
}
