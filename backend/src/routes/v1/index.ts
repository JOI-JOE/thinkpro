/**
 * routes/v1/index.ts
 * ----------------------------------------------------------------
 * Đây là route root của API version 1 (v1).
 *
 * - Trả về thông tin cơ bản về tình trạng hoạt động của API (heartbeat).
 * - Có thể dùng để kiểm tra API đang online, version hiện tại, thời gian hiện tại.
 * - Phù hợp cho các công cụ giám sát (health check) hoặc client ping thử.
 */

/**
 * Node modules
 */

import { Router } from 'express';
const router = Router();

/**
 * Routes
 */
import authRoutes from '@/routes/v1/auth';
import userRoutes from '@/routes/v1/user';

/**
 * Root route
 */
router.get('/', (req, res) => {
  res.json({
    message: 'API is live',
    status: 'ok',
    version: '1.0.0',
    doc: '',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);

router.use('/users', userRoutes);

export default router;
