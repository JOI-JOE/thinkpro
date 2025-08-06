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
import { MongoServerError } from 'mongodb';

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

/**
 * Hàm xử lý và định dạng lỗi từ ZodError
 * @param res - Đối tượng Response từ Express
 * @param error - Đối tượng ZodError chứa thông tin lỗi validate
 * @returns Response JSON với thông tin lỗi
 */
const formatZodError = (res: Response, error: ZodError): Response => {
  const errors = error.issues?.length
    ? error.issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }))
    : [];
  // Trả về response chuẩn hóa
  return res.status(HTTPSTATUS.BAD_REQUEST).json({
    success: false,
    message: 'Validation failed',
    error: {
      code: ErrorCodeEnum.VALIDATION_ERROR,
      status: HTTPSTATUS.BAD_REQUEST,
      details: errors,
    },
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
      success: false,
      message: 'Invalid json format. Please check your request',
      error: {
        message: 'Invalid json format',
        code: ErrorCodeEnum.VALIDATION_ERROR,
        status: HTTPSTATUS.BAD_REQUEST,
      },
    });
  }

  if (error instanceof ZodError) {
    return formatZodError(res, error);
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      error: {
        message: error.message,
        code: error.errorCode || ErrorCodeEnum.INTERNAL_SERVER_ERROR,
        status: error.statusCode,
      },
    });
  }

  if (
    error instanceof MongoServerError &&
    error.code === 11000 &&
    error.keyValue
  ) {
    const field = Object.keys(error.keyValue)[0];
    return res.status(HTTPSTATUS.CONFLICT).json({
      success: false,
      message: `${field} already exists`,
      error: {
        message: `${field} already exists`,
        code: ErrorCodeEnum.DATA_CONFLICT,
        status: HTTPSTATUS.CONFLICT,
      },
    });
  }

  if (error instanceof TokenExpiredError) {
    return res.status(HTTPSTATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Refresh token expired, please login again',
      error: {
        message: 'Token expired',
        code: ErrorCodeEnum.AUTH_TOKEN_EXPIRED,
        status: HTTPSTATUS.UNAUTHORIZED,
      },
    });
  }

  if (error instanceof JsonWebTokenError) {
    return res.status(HTTPSTATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Invalid token',
      error: {
        message: 'Invalid token',
        code: ErrorCodeEnum.AUTH_INVALID_TOKEN,
        status: HTTPSTATUS.UNAUTHORIZED,
      },
    });
  }

  // fallback error
  logger.error(`Unhandled error at ${req.method} ${req.path}`, error);

  return res.status(HTTPSTATUS.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: 'Internal Server Error',
    error: {
      message: error?.message || 'Unknown error occurred',
      code: ErrorCodeEnum.INTERNAL_SERVER_ERROR,
      status: HTTPSTATUS.INTERNAL_SERVER_ERROR,
    },
    ...(config.NODE_ENV === 'development' && { stack: error.stack }),
  });
};
