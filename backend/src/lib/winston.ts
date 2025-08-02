/**
 * Node modules
 */

/**
 * là một thư viện logging, giúp bạn ghi log theo nhiều cấp độ (info, error, warn, debug...)
 */
import winston from 'winston';

/**
 * Custom modules
 */
import { config } from '@/config';

const { combine, timestamp, json, errors, align, printf } = winston.format;

// Define the transport array to hold different logging transports
const transports: winston.transport[] = [];

// if the application is not running in production, add a console transport

if (config.NODE_ENV !== 'production') {
  transports.push(
    new winston.transports.Console({
      format: combine(
        winston.format.colorize({ all: true }), // Add colors to log levels
        timestamp({ format: 'YYYY-MM-DD hh:mm:ss A' }), // add timestamp
        align(),
        printf(({ timestamp, level, message, ...meta }) => {
          const metaStr = Object.keys(meta).length
            ? `\n${JSON.stringify(meta)}`
            : '';

          return `${timestamp} [${level.toUpperCase()}] : ${message}${metaStr}`;
        }),
      ),
    }),
  );
}

// Create a logger instance using Winston
const logger = winston.createLogger({
  level: config.LOG_LEVEL, // set the default logging level to 'info'
  format: combine(timestamp(), errors({ stack: true }), json()), // Use JSON format for log
  transports,
  silent: config.NODE_ENV === 'test', // Disable logging in test environment
});

export { logger };
