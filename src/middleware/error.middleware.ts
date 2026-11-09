import { NextFunction, Request, Response } from "express";
import multer from "multer";
import { UniqueConstraintError, ValidationError } from "sequelize";
import { ZodError } from "zod";
import { HttpError } from "../utils/http-error.js";

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (error instanceof ZodError) {
    res.status(400).json({
      message: "Request validation failed.",
      errors: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }
  if (error instanceof HttpError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }
  if (error instanceof multer.MulterError) {
    const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    res.status(statusCode).json({ message: error.message });
    return;
  }
  if (error instanceof UniqueConstraintError) {
    res.status(409).json({ message: "A record with that value already exists." });
    return;
  }
  if (error instanceof ValidationError) {
    res.status(400).json({ message: "The submitted data is invalid." });
    return;
  }
  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    res.status(400).json({ message: "Request body contains invalid JSON." });
    return;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    res.status(413).json({ message: "Request body is too large." });
    return;
  }
  console.error("Unhandled API error:", error);
  res.status(500).json({
    message: "Internal server error",
  });
}
