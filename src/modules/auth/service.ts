import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import type { FastifyInstance } from "fastify";
import type { Redis } from "ioredis";
import { env } from "../../config/env.js";
import { parseDurationToSeconds } from "../../utils/duration.js";
import type { AuthRepository } from "./repository.js";
import type {
  AuthResult,
  LoginInput,
  PublicUser,
  RegisterInput,
} from "./types.js";
import type { User } from "../../models/users.js";
import { ConflictError, UnauthorizedError } from "../../utils/errors.js";

const SALT_ROUNDS = 10;
const REFRESH_TTL_SECONDS = parseDurationToSeconds(env.JWT_REFRESH_TTL);
const REFRESH_KEY_PREFIX = "refresh_token:";

function toPublicUser(user: User): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export class AuthService {
  constructor(
    private readonly repo: AuthRepository,
    private readonly redis: Redis,
    private readonly app: FastifyInstance,
  ) {}

  private signAccessToken(user: User): string {
    return this.app.jwt.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  }

  private async issueRefreshToken(userId: string): Promise<string> {
    const token = crypto.randomBytes(48).toString("base64url");
    await this.redis.set(
      `${REFRESH_KEY_PREFIX}${hashToken(token)}`,
      userId,
      "EX",
      REFRESH_TTL_SECONDS,
    );
    return token;
  }

  private async revokeRefreshToken(token: string): Promise<void> {
    await this.redis.del(`${REFRESH_KEY_PREFIX}${hashToken(token)}`);
  }

  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await this.repo.findByEmail(input.email);
    if (existing) {
      throw new ConflictError("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await this.repo.create({
      email: input.email,
      passwordHash,
      fullName: input.fullName,
    });

    const accessToken = this.signAccessToken(user);
    const refreshToken = await this.issueRefreshToken(user.id);

    return { user: toPublicUser(user), tokens: { accessToken, refreshToken } };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.repo.findByEmail(input.email);
    if (!user || !user.isActive) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const accessToken = this.signAccessToken(user);
    const refreshToken = await this.issueRefreshToken(user.id);

    return { user: toPublicUser(user), tokens: { accessToken, refreshToken } };
  }

  async refresh(oldRefreshToken: string): Promise<AuthResult> {
    const userId = await this.redis.get(
      `${REFRESH_KEY_PREFIX}${hashToken(oldRefreshToken)}`,
    );

    if (!userId) {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    await this.revokeRefreshToken(oldRefreshToken);

    const user = await this.repo.findById(userId);
    if (!user) {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    const accessToken = this.signAccessToken(user);
    const refreshToken = await this.issueRefreshToken(user.id);

    return { user: toPublicUser(user), tokens: { accessToken, refreshToken } };
  }

  async logout(refreshToken: string): Promise<void> {
    await this.revokeRefreshToken(refreshToken);
  }
}
