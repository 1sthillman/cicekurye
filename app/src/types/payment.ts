// Payment Types for ÇiçekKurye - iyzico Integration

export type PaymentStatus = 
  | 'pending'      // Ödeme bekleniyor
  | 'processing'   // İşleniyor
  | 'completed'    // Tamamlandı
  | 'failed'       // Başarısız
  | 'refunded'     // İade edildi
  | 'cancelled';   // İptal edildi

export type PaymentMethod = 
  | 'credit_card'  // Kredi kartı
  | 'debit_card'   // Banka kartı
  | 'cash'         // Nakit
  | 'bank_transfer'; // Havale/EFT

export type TransactionType = 
  | 'order_payment'     // Sipariş ödemesi
  | 'courier_payout'    // Kurye ödemesi
  | 'refund'           // İade
  | 'commission';      // Komisyon

export interface PaymentIntent {
  id: string;
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string; // TRY
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string;
  metadata: {
    orderId: string;
    floweristId: string;
    courierId?: string;
  };
  iyzicoPaymentId?: string;
  iyzicoConversationId?: string;
  createdAt: Date;
  updatedAt?: Date;
  completedAt?: Date;
  failureReason?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  orderId?: string;
  orderNumber?: string;
  amount: number;
  currency: string; // TRY
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  description: string;
  iyzicoPaymentId?: string;
  iyzicoTransactionId?: string;
  createdAt: Date;
  completedAt?: Date;
  failureReason?: string;
  metadata?: Record<string, any>;
}

export interface PaymentCard {
  id: string;
  userId: string;
  cardAlias: string; // iyzico card alias
  cardToken: string; // iyzico card token
  last4: string;
  brand: string; // visa, mastercard, troy
  expiryMonth: number;
  expiryYear: number;
  cardHolderName: string;
  isDefault: boolean;
  createdAt: Date;
}

export interface Payout {
  id: string;
  courierId: string;
  courierName: string;
  amount: number;
  currency: string; // TRY
  status: PaymentStatus;
  orderIds: string[];
  orderCount: number;
  period: {
    start: Date;
    end: Date;
  };
  bankAccount?: {
    accountHolderName: string;
    iban: string;
    bankName: string;
  };
  createdAt: Date;
  completedAt?: Date;
  failureReason?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  floweristId: string;
  floweristName: string;
  courierId?: string;
  courierName?: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  commission: number;
  tax: number;
  total: number;
  currency: string;
  status: 'draft' | 'sent' | 'paid' | 'cancelled';
  issuedAt: Date;
  dueAt: Date;
  paidAt?: Date;
  pdfUrl?: string;
}

export interface PaymentSettings {
  userId: string;
  iyzicoSubMerchantKey?: string; // Alt üye işyeri anahtarı (kuryeler için)
  defaultCardId?: string;
  autoPayoutEnabled: boolean;
  payoutSchedule: 'daily' | 'weekly' | 'monthly';
  minimumPayoutAmount: number;
  currency: string; // TRY
  tcKimlikNo?: string; // TC Kimlik No
  vergiNo?: string; // Vergi No (şirketler için)
  billingAddress?: {
    address: string;
    city: string;
    district: string;
    postalCode: string;
    country: string; // Turkey
  };
  bankAccount?: {
    accountHolderName: string;
    iban: string;
    bankName: string;
  };
}

export interface PaymentStats {
  userId: string;
  totalEarnings: number;
  totalPayouts: number;
  pendingAmount: number;
  availableBalance: number;
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  averageOrderValue: number;
  currency: string;
  lastPayoutAt?: Date;
  updatedAt: Date;
}
