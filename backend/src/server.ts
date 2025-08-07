/**
 *  Node module
 */
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import helmet from 'helmet';
/**
 *  Custom modules
 */
import { config } from '@/config';
import limiter from '@/lib/express_rate_limits';
import { connectToDatabase, disconnectFromDatabase } from './lib/mongoose';
import { logger } from '@/lib/winston';

/**
 * Middleware
 */
import { zodErrorHandler } from './middlewares/errorHandlers/zod.handler';
import { dbErrorHandler } from './middlewares/errorHandlers/db.handler';
import { authErrorHandler } from './middlewares/errorHandlers/auth.handler';
import { fallbackErrorHandler } from './middlewares/errorHandlers/fallback.handler';

/**
 * Router
 */
import v1Routes from '@/routes/v1';

/**
 *  Types
 */
import type { CorsOptions } from 'cors';

/**
 * Express app initial
 */
const app = express();

// Configure CORS options
const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (
      config.NODE_ENV === 'development' ||
      !origin ||
      config.WHITELIST_ORIGINS.includes(origin)
    ) {
      callback(null, true);
    } else {
      // Redirect requests from non-whitelisted origins
      callback(
        new Error(`CORS error: ${origin} is not allowed by CORS`),
        false,
      );
      logger.warn(`CORS error: ${origin} is not allowed by CORS`);
    }
  },
};

// Apply CORS middleware
app.use(cors(corsOptions));

// Enable JSON request body parsing
app.use(express.json());

// Enable URL-encoded request body parsing with extended with extended mode
// `extended : true` allows rich objects and arrays via querystring library
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

// Enable response compression to reduce payload size and improve performance
app.use(
  compression({
    threshold: 1024, // Only compress responses larger than 1KB
  }),
);

// Use Helmet to enhance security by setting various HTTP headers
app.use(helmet());

// Apply rate limiting middleware to prevent excessive request and enhance security
app.use(limiter);

/**
 * Immediately Invoked Async Function Expression (IIFE) để khởi động server.
 *
 * - Thử kết nối đến cơ sở dữ liệu trước khi khởi động server.
 * - Định nghĩa API route ('/api/v1').
 * - Khởi động server trên cổng PORT đã chỉ định và ghi log URL chạy.
 * - Nếu xảy ra lỗi trong quá trình khởi động, ghi log lỗi và quá trình thoát với status 1.
 */
(async () => {
  try {
    await connectToDatabase();

    app.use('/api/v1', v1Routes);

    // ----------------------------------------
    // Áp dụng các Middleware Bắt Lỗi theo thứ tự ưu tiên
    // ----------------------------------------
    app.use(zodErrorHandler);
    app.use(dbErrorHandler);
    app.use(authErrorHandler);
    // Đặt middleware cuối cùng để xử lý tất cả lỗi còn lại
    app.use(fallbackErrorHandler);

    app.listen(config.PORT, () => {
      logger.info(`Server running http://localhost:${config.PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start the server', err);

    if (config.NODE_ENV === 'production') process.exit(1);
  }
})();

/**
 * Xử lý việc tắt server một cách an toàn bằng cách ngắt kết nối khỏi cơ sở dữ liệu.
 *
 * - Thử ngắt kết nối khỏi cơ sở dữ liệu trước khi tắt server.
 * - Ghi log thông báo thành công nếu quá trình ngắt kết nối thành công.
 * - Nếu xảy ra lỗi trong quá trình ngắt kết nối, ghi log lỗi ra console.
 * - Thoát quá trình với mã trạng thái '0' (chỉ định một lần tắt thành công).
 */
const handleServerShutdown = async () => {
  try {
    await disconnectFromDatabase();
    logger.warn(`Server SHUTDOWN`);
    process.exit(0);
  } catch (err) {
    logger.error(`Error during server shutdown`, err);
  }
};

/**
 * Lắng nghe các tín hiệu dừng ('SIGTERM' và 'SIGINT').
 *
 * - 'SIGTERM' thường được gửi khi dừng một quá trình (ví dụ, lệnh 'kill' hoặc tắt container).
 * - 'SIGINT' được kích hoạt khi người dùng ngắt quá trình (ví dụ, nhấn 'Ctrl + C').
 * - Khi một trong hai tín hiệu được nhận, 'handleServerShutdown' được thực thi để đảm bảo dọn dẹp đúng cách.
 */
process.on('SIGTERM', handleServerShutdown);
process.on('SIGINT', handleServerShutdown);
