import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { AppError } from "./errors.js";

export function errorHandler(
  error: FastifyError | ZodError | AppError,
  request: FastifyRequest,
  reply: FastifyReply,
): void {
  request.log.error(
    { err: error },
    "An error occurred while processing the request",
  );

  if (error instanceof ZodError) {
    reply.status(400).send({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: error.flatten(),
      },
    });
    return;
  }

  if (error instanceof AppError) {
    reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    });
    return;
  }

  // Handle other errors (e.g., FastifyError)

  const fastifyErr = error as FastifyError;
  const statusCode = fastifyErr.statusCode ?? 500;

  reply.status(statusCode).send({
    error: {
      code: fastifyErr.code ?? "INTERNAL_SERVER_ERROR",
      message: fastifyErr.message ?? "An unexpected error occurred",
    },
  });
}
