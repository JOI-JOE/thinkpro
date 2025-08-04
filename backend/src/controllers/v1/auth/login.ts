/**
 * Custom modules
 */
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { generateAccessToken, generateRefreshToken } from '@/lib/jwt';
import { logger } from '@/lib/winston';
import { config } from '@/config';
/**
 * Models
 */
import User, { IUser } from '@/models/user.model';
import Token from '@/models/token.model';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { loginSchema } from '@/validation/auth.validate';
import { HTTPSTATUS } from '@/config/http.config';
import { NotFoundException, UnauthorizedException } from '@/utils/appError';

type UserData = Pick<IUser, 'email' | 'password'>;

const login = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { email, password } = loginSchema.parse(req.body) as UserData;

    const user = await User.findOne({ email })
      .select('username email password role')
      .lean()
      .exec();

    if (!user) {
      logger.warn(`Login failed: User with email ${email} not found`);

      throw new NotFoundException('User not found');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.warn(`Login failed: Invalid password for email ${email}`);

      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate access token and refresh token for new user
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Store refresh token in db
    await Token.create({ token: refreshToken, userId: user._id });
    logger.info('Refresh token created for user', {
      userId: user._id,
      token: refreshToken,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    res.status(HTTPSTATUS.CREATED).json({
      user: {
        user: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken,
    });

    logger.info('User registered successfully', {
      user: user.username,
      email: user.email,
      role: user.role,
    });
  },
);

export default login;
