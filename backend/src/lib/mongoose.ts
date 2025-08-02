/**
 * Node modules
 */
import mongoose from 'mongoose';

/**
 * Custom modules
 */
import { config } from '@/config';
import { logger } from '@/lib/winston';

/**
 * Types
 */
import type { ConnectOptions } from 'mongoose'; // import chỉ type , không ảnh hướng đến kích thước build, tránh vòng lặp

/**
 * Client option
 */
const clientOptions: ConnectOptions = {
  dbName: 'thinkpro-db',
  appName: 'Thinkpro API',
  serverApi: {
    version: '1',
    strict: true,
    deprecationErrors: true,
  },
};

/**
 * Thiết lập kết nối đến cơ sở dữ liệu MongoDB sử dụng Mongoose.
 *
 * - Nếu xảy ra lỗi trong quá trình kết nối, ném ra một lỗi với thông điệp mô tả.
 * - Sử dụng 'MONGO_URI' làm chuỗi kết nối.
 * - 'clientOptions' chứa các cấu hình bổ sung cho Mongoose.
 * - Lỗi được xử lý đúng cách và ném lại để gỡ lỗi tốt hơn.
 */
export const connectToDatabase = async (): Promise<void> => {
  if (!config.MONGO_URI) {
    throw new Error('MongoDB URI is not defined in the configuration.');
  }

  try {
    await mongoose.connect(config.MONGO_URI, clientOptions);

    logger.info('Connected to the database successfully.', {
      uri: config.MONGO_URI,
      options: clientOptions,
    });
  } catch (err) {
    if (err instanceof Error) {
      throw err;
    }

    logger.error('Error connecting to the database', err);
  }
};

/**
 * Ngắt kết nối từ cơ sở dữ liệu MongoDB sử dụng Mongoose.
 *
 * - Hàm này thử ngắt kết nối từ cơ sở dữ liệu một cách bất đồng bộ.
 * - Nếu quá trình ngắt kết nối thành công, thông điệp thành công sẽ được ghi log.
 * - Nếu xảy ra lỗi, lỗi sẽ được ném lại dưới dạng một lỗi mới (nếu là instance của Error) hoặc ghi log ra console.
 */
export const disconnectFromDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();

    logger.info('Disconnected from the database successfully');
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(err.message);
    }

    logger.error('Error disconnecting from the database', err);
  }
};
