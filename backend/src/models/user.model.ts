/**
 * Node modules
 */
import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';
import { Permissions, PermissionType } from '@/enums/role.enum';

export interface IUser {
  username: string;
  email: string;
  role: PermissionType[];
  password: string;
  phoneNumber?: string;
}

/**
 * User schema
 */
const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: false,
      trim: true,
    },
    email: {
      // cách cũ vì tôi đã sử lý lỗi tổng ở chỗ khác
      // type: String,
      // required: [true, 'Email is required'],
      // maxLength: [50, 'Email must be less than 50 characters'],
      // unique: [true, 'Email must be unique'],
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    role: {
      type: [String],
      required: true,
      enum: Object.values(Permissions),
      default: [Permissions.USER],
    },
    password: {
      type: String,
      select: false,
    },
    phoneNumber: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
    return;
  }

  // Hash the password
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

export default model<IUser>('User', userSchema);
