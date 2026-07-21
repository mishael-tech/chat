export class AppError extends Error {
    public readonly statusCode: number;
    public readonly code: string;
    public readonly details?: unknown;

    constructor(message: string, statusCode = 500, code = "INTERNAL_ERROR", details?: unknown) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
    }
}

export class BadRequestError extends AppError {
    constructor(message = "Bad Request", details?: unknown){
        super(message, 400, "BAD_REQUEST", details);
    }
}

export const UnauthorizedError = class extends AppError {
    constructor(message = "Unauthorized", details?: unknown){
        super(message, 401, "UNAUTHORIZED");
    }
}

export const ForbiddenError = class extends AppError {
    constructor(message = "Forbidden", details?: unknown){
        super(message, 403, "FORBIDDEN");
    }
}

export const NotFoundError = class extends AppError {
    constructor(message = "Not Found", details?: unknown){
        super(message, 404, "NOT_FOUND");
    }
}       

export const ConflictError = class extends AppError {
    constructor(message = "Conflict", details?: unknown){
        super(message, 409, "CONFLICT");
    }
}

