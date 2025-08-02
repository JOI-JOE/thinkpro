/**
 * utils/get-env.ts
 * ---------------------------------------------------
 * Hàm tiện ích để lấy biến môi trường một cách an toàn.
 * - Có thể chỉ định giá trị mặc định
 * - Có thể ép kiểu sang number, boolean, array
 */

export const getEnv = (key: string, defaultValue?: string): string => {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue === undefined) {
      throw new Error(`Environment variable ${key} is not set`);
    }
    return defaultValue;
  }
  return value;
};
