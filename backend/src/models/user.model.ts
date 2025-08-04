/**
 * Node modules
 */
import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';
import { Permissions, PermissionType } from '@/enums/role.enum';
import { Providers, ProviderType } from '@/enums/provider.enum';

export interface IProvider {
  provider: ProviderType; // Tên nhà cung cấp (google, facebook, apple, v.v.)
  providerId: string; // ID duy nhất từ nhà cung cấp
  email?: string; // Email từ nhà cung cấp (nếu có)
  displayName?: string; // Tên hiển thị từ nhà cung cấp (nếu có)
}

export interface IUser {
  username: string;
  email: string;
  role: PermissionType[];
  password: string;
  phoneNumber?: string;
  providers: IProvider[];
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
    providers: [
      {
        provider: {
          type: String,
          required: true,
          enum: Object.values(Providers),
        },
        providerId: {
          type: String,
          required: true,
          unique: true,
        },
        email: {
          type: String,
          trim: true,
          lowercase: true,
        },
        displayName: {
          type: String,
          trim: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

// Thêm index cho email và providerId
// Tạo index tăng dần (1) cho trường email, đảm bảo mỗi email là duy nhất trong cơ sở dữ liệu, 
// giúp tăng tốc độ truy vấn và tránh trùng lặp email
userSchema.index({ email: 1 }, { unique: true }); 
// Tạo index tăng dần (1) cho trường providerId trong mảng providers, đảm bảo mỗi providerId là duy nhất,
// sử dụng sparse: true để cho phép giá trị null mà không vi phạm ràng buộc duy nhất
userSchema.index({ 'providers.providerId': 1 }, { unique: true, sparse: true });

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
