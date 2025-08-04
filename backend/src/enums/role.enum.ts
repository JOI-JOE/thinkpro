export const Permissions = {
  ADMIN: 'ADMIN',
  USER: 'USER',
  STAFF: 'STAFF',
} as const;

export type PermissionType = keyof typeof Permissions;
