import { ErrorRequestHandler, Response } from 'express';
import { ZodError } from 'zod';
import { HTTPSTATUS } from '@/config/http.config';
import { ErrorCodeEnum } from '@/enums/error-code.enum';

const formatZodError = (res: Response, error: ZodError): Response => {
  const errors = error.issues?.length
    ? error.issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }))
    : [];

  return res.status(HTTPSTATUS.BAD_REQUEST).json({
    success: false,
    error: {
      code: ErrorCodeEnum.VALIDATION_ERROR,
      status: HTTPSTATUS.BAD_REQUEST,
      message: 'Invalid input data',
      errors: errors,
    },
  });
};

export const zodErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return formatZodError(res, err);
  }
  next(err);
};
