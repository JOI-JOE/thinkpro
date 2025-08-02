/**
 *  Node module
 */
import dotenv from 'dotenv';
import { getEnv } from 'src/utils/get-env';

dotenv.config();

const envConfig = () => ({
  PORT: getEnv('PORT', '8000'),
  NODE_ENV: getEnv('NODE_ENV', 'development'),
  MONGO_URI: getEnv('MONGO_URI', ''),
  LOG_LEVEL: getEnv('LOG_LEVEL', 'info'),
  // danh sách những domain được phép kết nối hoặc gửi request đến server của bạn
  WHITELIST_ORIGINS: [''],
});

export const config = envConfig();
