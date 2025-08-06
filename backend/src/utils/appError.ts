/**
 * File: appError.ts
 *
 * Mục đích:
 * Định nghĩa các lớp Error tùy chỉnh (Custom Error Classes) dùng trong toàn bộ ứng dụng,
 * giúp quản lý và xử lý lỗi một cách rõ ràng, có cấu trúc hơn.
 *
 * Ví dụ:
 * - `BadRequestError` cho lỗi 400 (Request không hợp lệ)
 * - `UnauthorizedError` cho lỗi 401 (Không có quyền truy cập)
 * - `NotFoundError` cho lỗi 404 (Không tìm thấy tài nguyên)
 *
 * Những class này có thể được throw tại bất kỳ đâu trong code (service, controller, middleware),
 * và sẽ được middleware xử lý lỗi (`errorHandler`) bắt lại để trả về response JSON phù hợp.
 *
 * Lợi ích:
 * - Dễ debug và mở rộng
 * - Có thể gắn thêm thuộc tính như `statusCode`, `details`, v.v.
 * - Chuẩn hóa việc xử lý lỗi theo kiểu RESTful API
 */

import { HTTPSTATUS, HttpStatusCodeType } from '@/config/http.config';
import { ErrorCodeEnum, ErrorCodeEnumType } from '@/enums/error-code.enum';

// Error là class gốc đại diện cho lỗi trong runtime
// khuôn mẫu tạo nhiều đối tượng AppError -> cần cái này để tạo ra những phần sử nhỏ hơn
export class AppError extends Error {
  public statusCode: HttpStatusCodeType; // thuộc tính
  public errorCode?: ErrorCodeEnumType; // thuộc tính

  // constructor là hàm khởi tạo chạy khi bạn new AppError() -> tạo ra phần tử con
  // chúng ta có 3 phần tử : nội dung lỗi, phần tử cố định nếu không truyền gì
  // và errorCode là phần tử có hoặc không
  constructor(
    message: string,
    statusCode = HTTPSTATUS.INTERNAL_SERVER_ERROR,
    errorCode?: ErrorCodeEnumType,
  ) {
    // gọi đến constructor của class cha (ở đây là Error)
    // nếu không gọi message thì nó sẽ báo lỗi khi kế thừa

    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    Error.captureStackTrace(this, this.constructor);
    // this: Là instance của AppError đang được tạo ra.
    // this.constructor: Là hàm khởi tạo (constructor) của class hiện tại, tức là chính AppError.
  }
}

export class HttpException extends AppError {
  constructor(
    message = 'Http Exception Error',
    statusCode: HttpStatusCodeType,
    errorCode?: ErrorCodeEnumType,
  ) {
    super(message, statusCode, errorCode);
  }
}

export class ForbiddenException extends HttpException {
  constructor(message = 'Forbidden Source', errorCode?: ErrorCodeEnumType) {
    super(
      message,
      HTTPSTATUS.FORBIDDEN,
      errorCode || ErrorCodeEnum.RESOURCE_NOT_FOUND,
    );
  }
}

export class InternalServerException extends HttpException {
  constructor(
    message = 'Internal Server Error',
    errorCode?: ErrorCodeEnumType,
  ) {
    super(
      message,
      HTTPSTATUS.INTERNAL_SERVER_ERROR,
      errorCode || ErrorCodeEnum.INTERNAL_SERVER_ERROR,
    );
  }
}

export class NotFoundException extends HttpException {
  constructor(message = 'Resource not found', errorCode?: ErrorCodeEnumType) {
    super(
      message,
      HTTPSTATUS.NOT_FOUND,
      errorCode || ErrorCodeEnum.RESOURCE_NOT_FOUND,
    );
  }
}

export class BadRequestException extends HttpException {
  constructor(message = 'Bad Request', errorCode?: ErrorCodeEnumType) {
    super(
      message,
      HTTPSTATUS.BAD_REQUEST,
      errorCode || ErrorCodeEnum.VALIDATION_ERROR,
    );
  }
}

export class UnauthorizedException extends HttpException {
  constructor(message = 'Unauthorized Access', errorCode?: ErrorCodeEnumType) {
    super(
      message,
      HTTPSTATUS.UNAUTHORIZED,
      errorCode || ErrorCodeEnum.ACCESS_UNAUTHORIZED,
    );
  }
}

export class ConflictException extends HttpException {
  constructor(message = 'Conflict', errorCode?: ErrorCodeEnumType) {
    super(
      message,
      HTTPSTATUS.CONFLICT,
      errorCode || ErrorCodeEnum.DATA_CONFLICT,
    );
  }
}
