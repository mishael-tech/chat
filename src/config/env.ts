import "dotenv/config";
import {z} from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().default(4000),
    HOST: z.string().default("0.0.0.0"),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error", "fatal", "trace"]).default("info"),
    CORS_ORIGIN: z.string().default("*"),

    DATABASE_URL: z.url(),

    REDIS_URL: z.url(),

    JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
    JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),
    JWT_ACCESS_TTL: z.string().default("15m"),
    JWT_REFRESH_TTL: z.string().default("7d"),

    COOKIE_SECRET: z.string().min(32, "COOKIE_SECRET must be at least 32 characters"),


});

export type ENV = z.infer<typeof envSchema>;

function loadEnv(): ENV {
    const parsed = envSchema.safeParse(process.env);
    if (!parsed.success) {
        console.error("Invalid environment variables:");
        console.error(parsed.error.flatten().fieldErrors);
        process.exit(1);
    }
    return parsed.data;
}

export const env = loadEnv();