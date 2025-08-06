/**
 *  Node module
 */
import dotenv from 'dotenv';
import { getEnv } from 'src/utils/get-env';
/**
 * Types
 */
import type ms from 'ms';

dotenv.config();

const envConfig = () => ({
  PORT: getEnv('PORT', '8000'),
  NODE_ENV: getEnv('NODE_ENV', 'development'),
  MONGO_URI: getEnv('MONGO_URI', ''),
  LOG_LEVEL: getEnv('LOG_LEVEL', 'info'),
  // danh sách những domain được phép kết nối hoặc gửi request đến server của bạn
  JWT_ACCESS_SECRET: getEnv('JWT_ACCESS_SECRET'),
  JWT_REFRESH_SECRET: getEnv('JWT_REFRESH_SECRET'),
  ACCESS_TOKEN_EXPIRY: getEnv('ACCESS_TOKEN_EXPIRY') as ms.StringValue,
  REFRESH_TOKEN_EXPIRY: getEnv('REFRESH_TOKEN_EXPIRY') as ms.StringValue,
  WHITELIST_ORIGINS: [''],
  WHITELIST_ADMINS_MAIL: [
    'iknowhtml161@gmail.com',
    'haungodang2003@gmail.com',
    'kerenzadon109@gmail.com',
  ],
  defaultResLimit: 20,
  defaultResOffset: 0,
});

export const config = envConfig();
