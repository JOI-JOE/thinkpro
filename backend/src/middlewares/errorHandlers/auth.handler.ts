import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { HTTPSTATUS } from '@/config/http.config';
import { ErrorCodeEnum } from '@/enums/error-code.enum';

export const authErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof TokenExpiredError) {
    return res.status(HTTPSTATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        message: 'Token expired',
        code: ErrorCodeEnum.AUTH_TOKEN_EXPIRED,
        status: HTTPSTATUS.UNAUTHORIZED,
      },
    });
  }

  if (err instanceof JsonWebTokenError) {
    return res.status(HTTPSTATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        message: 'Invalid token',
        code: ErrorCodeEnum.AUTH_INVALID_TOKEN,
        status: HTTPSTATUS.UNAUTHORIZED,
      },
    });
  }

  next(err);
};
