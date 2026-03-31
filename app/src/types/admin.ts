// Admin Panel Types

export interface DashboardMetrics {
  // Sipariş Metrikleri
  totalOrders: number;
  activeOrders: number;
  pendingOrders: number;
  completedToday: number;
  cancelledToday: number;
  
  // Kullanıcı Metrikleri
  totalFlowerists: number;
  activeFlowerists: number;
  totalCouriers: number;
  onlineCouriers: number;
  pendingVerifications: number;
  
  // Finansal Metrikler
  todayRevenue: number;
  monthlyRevenue: number;
  totalRevenue: number;
  platformCommission: number;
  pendingPayouts: number;
  
  // Performans Metrikleri
  averageDeliveryTime: number;
  averageRating: number;
  successRate: number;
  cancellationRate: number;
}

export interface Activity {
  id: string;
  timestamp: Date;
  type: 'order' | 'user' | 'payment' | 'system';
  action: string;
  description: string;
  userId?: string;
  userName?: string;
  metadata?: any;
}

export interface AuditLog {
  id: string;
  timestamp: Date;
  userId: string;
  userRole: string;
  action: string;
  resource: string;
  resourceId: string;
  changes?: {
    before: any;
    after: any;
  };
  ipAddress: string;
  userAgent: string;
  success: boolean;
  errorMessage?: string;
}

export interface SystemSettings {
  commission: CommissionSettings;
  payment: PaymentSettings;
  order: OrderSettings;
  notification: NotificationSettings;
  firebase: FirebaseSettings;
}

export interface CommissionSettings {
  courierCommissionRate: number;
  floweristCommissionRate: number;
  minimumOrderAmount: number;
  maximumOrderAmount: number;
  minimumDeliveryFee: number;
  maximumDeliveryFee: number;
}

export interface PaymentSettings {
  iyzicoApiKey: string;
  iyzicoSecretKey: string;
  iyzicoBaseUrl: string;
  minimumPaymentAmount: number;
  maximumPaymentAmount: number;
  autoPayoutEnabled: boolean;
  autoPayoutThreshold: number;
  autoPayoutSchedule: 'daily' | 'weekly' | 'monthly';
  refundEnabled: boolean;
  refundTimeLimit: number;
  partialRefundEnabled: boolean;
}

export interface OrderSettings {
  bidTimeLimit: number;
  pickupTimeLimit: number;
  deliveryTimeLimit: number;
  autoAssignEnabled: boolean;
  autoAssignDelay: number;
  autoCancelEnabled: boolean;
  autoCancelDelay: number;
  notifyOnNewOrder: boolean;
  notifyOnBidReceived: boolean;
  notifyOnStatusChange: boolean;
  maxActiveOrdersPerFlowerist: number;
  maxActiveOrdersPerCourier: number;
  minDistanceForDelivery: number;
  maxDistanceForDelivery: number;
}

export interface NotificationSettings {
  fcmEnabled: boolean;
  fcmServerKey: string;
  emailEnabled: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  smsEnabled: boolean;
  smsProvider: string;
  smsApiKey: string;
}

export interface FirebaseSettings {
  dailyReadLimit: number;
  dailyWriteLimit: number;
  enableOptimization: boolean;
  cacheEnabled: boolean;
  cacheDuration: number;
  syncInterval: number;
  offlineQueueEnabled: boolean;
  maxOfflineQueueSize: number;
  enableMonitoring: boolean;
  alertThreshold: number;
  alertEmail: string;
}

export interface FinancialDashboard {
  today: {
    totalOrders: number;
    totalRevenue: number;
    platformCommission: number;
    iyzicoFees: number;
    netRevenue: number;
    courierPayouts: number;
  };
  monthly: {
    totalOrders: number;
    totalRevenue: number;
    platformCommission: number;
    iyzicoFees: number;
    netRevenue: number;
    courierPayouts: number;
    floweristPayments: number;
  };
  pending: {
    pendingPayments: number;
    pendingPayouts: number;
    pendingRefunds: number;
  };
  wallets: {
    totalFloweristBalance: number;
    totalCourierBalance: number;
    platformBalance: number;
  };
}

export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'credit' | 'debit';
  amount: number;
  balance: number;
  description: string;
  reference?: string;
  createdAt: Date;
}
