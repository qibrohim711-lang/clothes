import { Request, Response, NextFunction } from 'express';

export const notFound = (req: Request, res: Response, _next: NextFunction): void => {
  res.status(404).json({
    success: false,
    message: `Resource not found - ${req.originalUrl}`,
  });
};

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction): void => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';

  // Mongoose invalid ObjectId CastError -> 400 Bad Request
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'resource'} identifier`;
  }

  // Mongoose schema ValidationError -> 400 Bad Request
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const msgs = Object.values(err.errors || {}).map((e: any) => e.message);
    message = msgs.join(', ') || 'Validation error';
  }

  // MongoDB duplicate key error (E11000) -> 400 Bad Request
  if (err.code === 11000) {
    statusCode = 400;
    const dupField = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `Duplicate value for ${dupField}`;
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || undefined,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
