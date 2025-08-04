/**
 * Middleware helper để xử lý các controller bất đồng bộ (async).
 * Tự động bắt lỗi và chuyển đến middleware xử lý lỗi của Express thông qua `next(error)`.
 *
 * Sử dụng khi viết controller async để không phải viết try-catch thủ công.
 *
 * Ví dụ:
 *   app.get('/api/users', asyncHandler(async (req, res) => {
 *     const users = await User.find();
 *     res.json(users);
 *   }));
 */


import { NextFunction, Request, Response } from 'express';

type AsyncControllerType = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<any>;

export const asyncHandler =
  (controller: AsyncControllerType): AsyncControllerType =>
  async (req, res, next) => {
    try {
      await controller(req, res, next);
    } catch (error) {
      next(error);
    }
  };
