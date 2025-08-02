/**
 * lib/express_rate_limits.js
 * ----------------------------------------------------
 * Middleware rate limit cho Express sử dụng express-rate-limit
 *
 * - Mục đích: Giới hạn số lượng request từ một IP trong một khoảng thời gian
 * - Bảo vệ API khỏi bị spam, brute force hoặc tấn công DDoS nhỏ
 * - Có thể gắn middleware này vào từng route hoặc toàn bộ app
 */

/**
 * Node modules
 */
import { rateLimit } from 'express-rate-limit';

// Configure rate limiting middleware to preven abuse
const limiter = rateLimit({
  windowMs: 60000, // 1-minute time window for request limiting
  limit: 60, // Allow a maxium of 60 requests per window per ID
  standardHeaders: 'draft-8', // Use the latest standard rate-limit headers
  legacyHeaders: false, // Disable deprecated X-RateLimit headers
  message: {
    error:
      'You have sent too many requests in a given amount of time. Please try again later.',
  },
});

export default limiter;
