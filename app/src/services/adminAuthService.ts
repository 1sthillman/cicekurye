// Admin Authentication Service
import type { Admin } from '@/types';

const ADMIN_CREDENTIALS = {
  email: 'st@gmail.com',
  password: 'tiespist786593*',
};

export const adminAuthService = {
  // Check if credentials match admin
  isAdminCredentials(email: string, password: string): boolean {
    return email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password;
  },

  // Get admin user object
  getAdminUser(): Admin {
    return {
      id: 'admin_master',
      email: ADMIN_CREDENTIALS.email,
      name: 'Super Admin',
      role: 'admin',
      phone: '+90 500 000 0000',
      avatar: '',
      isActive: true,
      createdAt: new Date(),
      permissions: {
        canManageUsers: true,
        canVerifyUsers: true,
        canBanUsers: true,
        canManageOrders: true,
        canCancelOrders: true,
        canReassignOrders: true,
        canManagePayments: true,
        canProcessRefunds: true,
        canAdjustBalances: true,
        canViewFinancials: true,
        canManageSettings: true,
        canViewLogs: true,
        canManageNotifications: true,
      },
      lastLoginAt: new Date(),
      loginHistory: [],
    };
  },

  // Validate admin session
  validateAdminSession(): boolean {
    // Check if admin is logged in (from localStorage or session)
    const adminSession = localStorage.getItem('admin_session');
    return adminSession === 'active';
  },

  // Set admin session
  setAdminSession(): void {
    localStorage.setItem('admin_session', 'active');
  },

  // Clear admin session
  clearAdminSession(): void {
    localStorage.removeItem('admin_session');
  },
};

export default adminAuthService;
