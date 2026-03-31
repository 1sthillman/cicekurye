// User Types
export type UserRole = 'flowerist' | 'courier' | 'admin' | null;

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone: string;
  avatar?: string;
  createdAt: Date;
  isActive: boolean;
  tcNo?: string;
  idCardFront?: string;
  idCardBack?: string;
  termsAcceptedAt?: Date;
  privacyAcceptedAt?: Date;
  kvkkAcceptedAt?: Date;
  settings?: {
    notifications?: any;
    appearance?: any;
    privacy?: any;
  };
}

export interface Flowerist extends User {
  role: 'flowerist';
  shopName: string;
  shopAddress: string;
  shopLat: number;
  shopLng: number;
  rating: number;
  totalOrders: number;
  balance: number; // Bakiye sistemi
  walletBalance: number; // Cüzdan bakiyesi
  // Kimlik doğrulama
  isVerified: boolean;
  verificationStatus?: 'pending' | 'approved' | 'rejected';
}

export interface Courier extends User {
  role: 'courier';
  vehicleType: 'motorcycle' | 'bicycle' | 'car';
  plateNumber?: string;
  currentLat?: number;
  currentLng?: number;
  isOnline: boolean;
  rating: number;
  totalDeliveries: number;
  balance: number;
  todayEarnings: number;
  // Banka bilgileri
  bankInfo?: {
    accountHolderName: string;
    iban: string;
    bankName: string;
    bankCode?: string;
  };
  // Kimlik doğrulama
  isVerified: boolean;
  verificationStatus?: 'pending' | 'approved' | 'rejected';
}

export interface Admin extends User {
  role: 'admin';
  permissions: AdminPermissions;
  lastLoginAt?: Date;
  loginHistory?: LoginRecord[];
}

export interface AdminPermissions {
  canManageUsers: boolean;
  canVerifyUsers: boolean;
  canBanUsers: boolean;
  canManageOrders: boolean;
  canCancelOrders: boolean;
  canReassignOrders: boolean;
  canManagePayments: boolean;
  canProcessRefunds: boolean;
  canAdjustBalances: boolean;
  canViewFinancials: boolean;
  canManageSettings: boolean;
  canViewLogs: boolean;
  canManageNotifications: boolean;
}

export interface LoginRecord {
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  success: boolean;
}

// Order Types
export type OrderStatus = 
  | 'pending' 
  | 'pending_payment'
  | 'assigned' 
  | 'picked_up' 
  | 'in_transit' 
  | 'delivered' 
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'refunded';

export interface CourierBid {
  id: string;
  orderId: string;
  courierId: string;
  courierName: string;
  courierRating: number;
  courierTotalDeliveries: number;
  bidAmount: number;
  estimatedTime: number;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  version?: number; // For conflict resolution
}

export interface Order {
  id: string;
  orderNumber: string;
  floweristId: string;
  floweristName: string;
  shopLat?: number;
  shopLng?: number;
  courierId?: string;
  courierName?: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryLat: number;
  deliveryLng: number;
  deliveryDate: Date;
  deliveryTimeSlot: string;
  publishAt?: Date; // Scheduled publish time
  items: OrderItem[];
  totalAmount: number;
  deliveryFee: number;
  maxDeliveryFee?: number; // Dükkanın belirledigi maksimum ücret
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  pickedUpAt?: Date;
  deliveredAt?: Date;
  distance?: number;
  estimatedTime?: number;
  bids?: CourierBid[];
  acceptedBidId?: string;
  version?: number; // For conflict resolution in sync
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price?: number; // Optional - no customer pricing
  description?: string;
  image?: string;
}

// Delivery Types
export interface Delivery {
  id: string;
  orderId: string;
  courierId: string;
  status: OrderStatus;
  startedAt: Date;
  completedAt?: Date;
  earnings: number;
  distance: number;
  duration: number;
  rating?: number;
  feedback?: string;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'delivery' | 'payment' | 'system' | 'info' | 'success' | 'warning' | 'error' | 'review' | 'store';
  priority?: 'low' | 'normal' | 'high';
  isRead: boolean;
  createdAt: Date;
  imageUrl?: string;
  data?: Record<string, any>;
}

// Store Product Types
export interface StoreProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  targetAudience: 'flowerist' | 'courier' | 'all';
  isActive: boolean;
  stock?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StorePurchase {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userRole: 'flowerist' | 'courier';
  quantity: number;
  totalPrice: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  createdAt: Date;
  completedAt?: Date;
  updatedAt?: Date;
  adminNote?: string;
}

// Stats Types
export interface FloweristStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  monthlyRevenue: number;
  averageRating: number;
}

export interface CourierStats {
  totalDeliveries: number;
  todayDeliveries: number;
  totalEarnings: number;
  todayEarnings: number;
  averageRating: number;
  onlineHours: number;
  acceptanceRate: number;
}

// Location Types
export interface Location {
  lat: number;
  lng: number;
  address?: string;
}

// Filter Types
export interface OrderFilter {
  status?: OrderStatus;
  dateFrom?: Date;
  dateTo?: Date;
  search?: string;
}

// Product Types
export interface Product {
  id: string;
  floweristId: string;
  name: string;
  description?: string;
  image?: string;
  price?: number;
  category?: string;
  stock?: number;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  status: 'draft' | 'published';
  publishDate?: Date;
  publishTime?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Theme Types
export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
}
