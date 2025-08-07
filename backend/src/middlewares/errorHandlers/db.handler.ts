import { ErrorRequestHandler } from 'express';
import { MongoServerError } from 'mongodb';
import { HTTPSTATUS } from '@/config/http.config';
import { ErrorCodeEnum } from '@/enums/error-code.enum';
import { ConflictException } from '@/utils/appError'; // Giả sử đây là class bạn đã tạo

export const dbErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // Bắt lỗi MongoServerError với mã 11000 (lỗi unique key)
  if (err instanceof MongoServerError && err.code === 11000 && err.keyValue) {
    const field = Object.keys(err.keyValue)[0];
    const message = `${field} already exists.`;

    // Tạo một mảng lỗi chi tiết
    const errors = [
      {
        field: field,
        message: message,
      },
    ];

    // Gửi phản hồi lỗi 409 CONFLICT và mã lỗi DATA_CONFLICT
    return res.status(HTTPSTATUS.CONFLICT).json({
      success: false,
      error: {
        code: ErrorCodeEnum.DATA_CONFLICT,
        status: HTTPSTATUS.CONFLICT,
        message: 'A resource with this value already exists.',
        errors: errors,
      },
    });
  }
  next(err);
};
