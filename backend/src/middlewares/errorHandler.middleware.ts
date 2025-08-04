/**
 * Hàm formatZodError dùng để xử lý và định dạng lỗi trả về từ Zod khi validate dữ liệu.
 * Nó chuyển đổi mảng lỗi `issues` của Zod thành danh sách các lỗi cụ thể theo trường (field),
 * rồi trả response JSON cho client với mã lỗi HTTP 400 (BAD_REQUEST).
 *
 * Ví dụ lỗi:
 * - Zod issue: { path: ['user', 'profile', 'name'], message: 'Required' }
 * - Trả về client: { field: 'user.profile.name', message: 'Required' }
 *
 * Dùng trong middleware hoặc controller khi cần phản hồi lỗi validate đầu vào.
 */

/**
 * Node modules
 */
import { ErrorRequestHandler, Response } from 'express';
import { z, ZodError } from 'zod';

/**
 * Custom
 */
import { HTTPSTATUS } from '@/config/http.config';
import { ErrorCodeEnum } from '@/enums/error-code.enum';
import { logger } from '@/lib/winston';
import { AppError } from '@/utils/appError';
import { config } from '@/config';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { MongooseError } from 'mongoose';

// Hàm xử lý lỗi validate từ Zod và trả về response lỗi chuẩn cho client
const formatZodError = (res: Response, error: z.ZodError) => {
  const errors = error?.issues?.map((err) => ({
    field: err.path.join('.'),
    message: err.message,
  }));
  return res.status(HTTPSTATUS.BAD_REQUEST).json({
    message: 'Validation failed',
    errors: errors,
    errorCode: ErrorCodeEnum.VALIDATION_ERROR,
  });
};

export const errorHandler: ErrorRequestHandler = (
  error,
  req,
  res,
  next,
): any => {
  logger.error(`Error occurred on path ${req.path}`, error);

  if (error instanceof SyntaxError) {
    return res.status(HTTPSTATUS.BAD_REQUEST).json({
      message: 'Invalid json format. Please check your request',
    });
  }

  if (error instanceof ZodError) {
    return formatZodError(res, error);
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      message: error.message,
      errorCode: error.errorCode,
    });
  }

  if (error instanceof TokenExpiredError) {
    return res.status(HTTPSTATUS.UNAUTHORIZED).json({
      message: 'Refresh token expired, please login again',
      errorCode: ErrorCodeEnum.AUTH_TOKEN_EXPIRED,
    });
  }

  if (error instanceof JsonWebTokenError) {
    return res.status(HTTPSTATUS.UNAUTHORIZED).json({
      message: 'Refresh token expired, please login ',
      errorCode: ErrorCodeEnum.AUTH_INVALID_TOKEN,
    });
  }

  logger.error(`Unhandled error at ${req.method} ${req.path}`, error);

  return res.status(HTTPSTATUS.INTERNAL_SERVER_ERROR).json({
    message: 'Internal Server Error',
    error: error?.message || 'Unknown error occurred',
    ...(config.NODE_ENV === 'development' && { stack: error.stack }),
  });
};
