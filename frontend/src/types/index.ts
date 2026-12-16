export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  roles: string[];
  permissions: string[];
  lastLoginAt: string | null;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface DashboardMetrics {
  totalEvents: number;
  activeEvents: number;
  totalUsers: number;
  totalPhotos: number;
  totalTransactions: number;
  totalSales: number;
}

export interface AuditLog {
  id: string;
  userId: string | null;
  user?: { email: string; firstName: string; lastName: string } | null;
  action: string;
  resource: string;
  resourceId: string | null;
  details: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface AppUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  roles: string[];
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
  userCount: number;
  permissions: string[];
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string | null;
}

export interface Setting {
  id: string;
  key: string;
  value: string;
  category: string;
  description: string | null;
}
