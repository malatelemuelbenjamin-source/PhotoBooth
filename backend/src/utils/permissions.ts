export const PERMISSIONS = {
  DASHBOARD_READ: 'dashboard.read',
  USERS_READ: 'users.read',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
  USERS_RESET_PASSWORD: 'users.reset_password',
  ROLES_READ: 'roles.read',
  ROLES_MANAGE: 'roles.manage',
  SETTINGS_READ: 'settings.read',
  SETTINGS_UPDATE: 'settings.update',
  AUDIT_READ: 'audit.read',
  SYSTEM_READ: 'system.read',
  EVENTS_READ: 'events.read',
  EVENTS_CREATE: 'events.create',
  EVENTS_UPDATE: 'events.update',
  EVENTS_DELETE: 'events.delete',
  REPORTS_READ: 'reports.read',
} as const;

export type PermissionName = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS: { name: PermissionName; resource: string; action: string; description: string }[] = [
  { name: PERMISSIONS.DASHBOARD_READ, resource: 'dashboard', action: 'read', description: 'View dashboard' },
  { name: PERMISSIONS.USERS_READ, resource: 'users', action: 'read', description: 'View users' },
  { name: PERMISSIONS.USERS_CREATE, resource: 'users', action: 'create', description: 'Create users' },
  { name: PERMISSIONS.USERS_UPDATE, resource: 'users', action: 'update', description: 'Update users' },
  { name: PERMISSIONS.USERS_DELETE, resource: 'users', action: 'delete', description: 'Delete users' },
  { name: PERMISSIONS.USERS_RESET_PASSWORD, resource: 'users', action: 'reset_password', description: 'Reset user passwords' },
  { name: PERMISSIONS.ROLES_READ, resource: 'roles', action: 'read', description: 'View roles' },
  { name: PERMISSIONS.ROLES_MANAGE, resource: 'roles', action: 'manage', description: 'Manage roles' },
  { name: PERMISSIONS.SETTINGS_READ, resource: 'settings', action: 'read', description: 'View settings' },
  { name: PERMISSIONS.SETTINGS_UPDATE, resource: 'settings', action: 'update', description: 'Update settings' },
  { name: PERMISSIONS.AUDIT_READ, resource: 'audit', action: 'read', description: 'View audit logs' },
  { name: PERMISSIONS.SYSTEM_READ, resource: 'system', action: 'read', description: 'View system status' },
  { name: PERMISSIONS.EVENTS_READ, resource: 'events', action: 'read', description: 'View events' },
  { name: PERMISSIONS.EVENTS_CREATE, resource: 'events', action: 'create', description: 'Create events' },
  { name: PERMISSIONS.EVENTS_UPDATE, resource: 'events', action: 'update', description: 'Update events' },
  { name: PERMISSIONS.EVENTS_DELETE, resource: 'events', action: 'delete', description: 'Delete events' },
  { name: PERMISSIONS.REPORTS_READ, resource: 'reports', action: 'read', description: 'View reports' },
];

export const ROLE_PERMISSIONS: Record<string, PermissionName[]> = {
  ADMINISTRATOR: ALL_PERMISSIONS.map((p) => p.name),
  OPERATOR: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.EVENTS_READ,
    PERMISSIONS.EVENTS_CREATE,
    PERMISSIONS.EVENTS_UPDATE,
  ],
  'REPORT VIEWER': [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.AUDIT_READ,
  ],
};
