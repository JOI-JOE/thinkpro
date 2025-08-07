import { ErrorRequestHandler } from 'express';
import { HTTPSTATUS } from '@/config/http.config';
import { ErrorCodeEnum, ErrorCodeEnumType } from '@/enums/error-code.enum';
import { AppError } from '@/utils/appError';
import { config } from '@/config';
import { logger } from '@/lib/winston';

export const fallbackErrorHandler: ErrorRequestHandler = (
  err,
  req,
  res,
  next,
) => {
  // Ghi log lỗi vào file
  logger.error(`Unhandled error at ${req.method} ${req.path}`, err);

  // Xử lý AppError (tương tự logic của bạn)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        code: err.errorCode || ErrorCodeEnum.INTERNAL_SERVER_ERROR,
        status: err.statusCode,
      },
    });
  }

  // Xử lý các lỗi khác, bao gồm cả SyntaxError
  let message = 'Unknown error occurred';
  let status = HTTPSTATUS.INTERNAL_SERVER_ERROR;
  let code: ErrorCodeEnumType = ErrorCodeEnum.INTERNAL_SERVER_ERROR;

  if (err instanceof SyntaxError) {
    message = 'Invalid json format';
    status = HTTPSTATUS.BAD_REQUEST;
    code = ErrorCodeEnum.VALIDATION_ERROR;
  }

  return res.status(status).json({
    success: false,
    error: {
      message: message,
      code: code,
      status: status,
    },
    ...(config.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
