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
  role: PermissionType;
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
      unique: true,
      required: false,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    role: {
      type: String,
      required: true,
      enum: Object.values(Permissions),
      default: Permissions.USER,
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
