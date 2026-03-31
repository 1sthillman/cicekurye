# 🎯 ÇİÇEK KURYE - KAPSAMLI ADMİN PANELİ SİSTEMİ

## 📋 İÇİNDEKİLER
1. [Sistem Genel Bakış](#sistem-genel-bakış)
2. [Admin Yetkileri ve Erişim](#admin-yetkileri-ve-erişim)
3. [Dashboard ve Analitik](#dashboard-ve-analitik)
4. [Kullanıcı Yönetimi](#kullanıcı-yönetimi)
5. [Sipariş Yönetimi](#sipariş-yönetimi)
6. [Finansal Yönetim](#finansal-yönetim)
7. [Canlı Takip Sistemi](#canlı-takip-sistemi)
8. [Bildirim ve İletişim](#bildirim-ve-iletişim)
9. [Sistem Ayarları](#sistem-ayarları)
10. [Güvenlik ve Denetim](#güvenlik-ve-denetim)

---

## 🎯 SİSTEM GENEL BAKIŞ

### Admin Paneli Amacı
Çiçek Kurye platformunun tüm operasyonlarını merkezi bir noktadan yönetmek, izlemek ve optimize etmek.

### Temel Özellikler
- ✅ **Gerçek Zamanlı İzleme**: Tüm siparişler, kuryeler ve işlemler canlı takip
- ✅ **Tam Yetki Kontrolü**: Her türlü işleme müdahale yetkisi
- ✅ **Detaylı Analitik**: Kapsamlı raporlama ve istatistikler
- ✅ **Finansal Yönetim**: Ödemeler, komisyonlar, cüzdan işlemleri
- ✅ **Kullanıcı Yönetimi**: Çiçekçi ve kurye onay/red/düzenleme
- ✅ **Sistem Sağlığı**: Firebase, performans ve hata izleme

---

## 🔐 ADMİN YETKİLERİ VE ERİŞİM

### Rol Tanımı
```typescript
export type UserRole = 'flowerist' | 'courier' | 'admin';

export interface Admin extends User {
  role: 'admin';
  permissions: AdminPermissions;
  lastLoginAt: Date;
  loginHistory: LoginRecord[];
}

export interface AdminPermissions {
  // Kullanıcı Yönetimi
  canManageUsers: boolean;
  canVerifyUsers: boolean;
  canBanUsers: boolean;
  
  // Sipariş Yönetimi
  canManageOrders: boolean;
  canCancelOrders: boolean;
  canReassignOrders: boolean;
  
  // Finansal Yönetim
  canManagePayments: boolean;
  canProcessRefunds: boolean;
  canAdjustBalances: boolean;
  canViewFinancials: boolean;
  
  // Sistem Yönetimi
  canManageSettings: boolean;
  canViewLogs: boolean;
  canManageNotifications: boolean;
}
```

### Firebase Rules Güncellemesi
```javascript
// firestore.rules - Admin erişimi ekle
function isAdmin() {
  return isAuthenticated() && getUserRole() == 'admin';
}

// Tüm koleksiyonlara admin tam erişimi
match /{document=**} {
  allow read, write: if isAdmin();
}
```

---

## 📊 DASHBOARD VE ANALİTİK

### Ana Dashboard Bileşenleri

#### 1. Gerçek Zamanlı Metrikler
```typescript
interface DashboardMetrics {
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
```

#### 2. Canlı Aktivite Akışı
- Son 50 işlem gerçek zamanlı gösterim
- Sipariş oluşturma, atama, teslim
- Ödeme işlemleri
- Kullanıcı kayıt/onay
- Sistem hataları ve uyarılar

#### 3. Grafikler ve Görselleştirme
- **Sipariş Trendi**: Saatlik/günlük/aylık
- **Gelir Grafiği**: Zaman bazlı gelir analizi
- **Bölge Haritası**: Sipariş yoğunluk haritası
- **Kurye Performansı**: En aktif kuryeler
- **Çiçekçi Performansı**: En çok sipariş veren dükkanlar

---

## 👥 KULLANICI YÖNETİMİ

### Çiçekçi Yönetimi

#### Listeleme ve Filtreleme
```typescript
interface FloweristFilter {
  status: 'all' | 'active' | 'inactive' | 'pending' | 'banned';
  verificationStatus: 'all' | 'verified' | 'pending' | 'rejected';
  sortBy: 'name' | 'createdAt' | 'totalOrders' | 'rating';
  search: string;
}

interface FloweristListItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  shopName: string;
  shopAddress: string;
  isActive: boolean;
  isVerified: boolean;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  totalOrders: number;
  rating: number;
  balance: number;
  walletBalance: number;
  createdAt: Date;
  lastOrderAt?: Date;
}
```

#### Detaylı Profil Görünümü
- **Temel Bilgiler**: Ad, email, telefon, TC No
- **Dükkan Bilgileri**: İsim, adres, konum (harita)
- **Kimlik Doğrulama**: Ön/arka kimlik fotoğrafları
- **İstatistikler**: Toplam sipariş, ortalama puan, gelir
- **Sipariş Geçmişi**: Tüm siparişler detaylı
- **Finansal Geçmiş**: Ödemeler, bakiye hareketleri
- **Aktivite Logu**: Tüm işlemler zaman damgalı

#### Admin İşlemleri
```typescript
// Admin Çiçekçi İşlemleri
interface AdminFloweristActions {
  // Onay/Red
  approveVerification(userId: string, notes?: string): Promise<void>;
  rejectVerification(userId: string, reason: string): Promise<void>;
  
  // Durum Değişiklikleri
  activateAccount(userId: string): Promise<void>;
  deactivateAccount(userId: string, reason: string): Promise<void>;
  banAccount(userId: string, reason: string, duration?: number): Promise<void>;
  
  // Bilgi Düzenleme
  updateProfile(userId: string, data: Partial<Flowerist>): Promise<void>;
  updateShopLocation(userId: string, lat: number, lng: number): Promise<void>;
  
  // Finansal İşlemler
  adjustBalance(userId: string, amount: number, reason: string): Promise<void>;
  addWalletBalance(userId: string, amount: number, reason: string): Promise<void>;
  
  // İletişim
  sendNotification(userId: string, title: string, message: string): Promise<void>;
  sendEmail(userId: string, subject: string, body: string): Promise<void>;
}
```

### Kurye Yönetimi

#### Listeleme ve Filtreleme
```typescript
interface CourierFilter {
  status: 'all' | 'active' | 'inactive' | 'online' | 'offline' | 'banned';
  verificationStatus: 'all' | 'verified' | 'pending' | 'rejected';
  vehicleType: 'all' | 'motorcycle' | 'bicycle' | 'car';
  sortBy: 'name' | 'createdAt' | 'totalDeliveries' | 'rating' | 'earnings';
  search: string;
}

interface CourierListItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleType: 'motorcycle' | 'bicycle' | 'car';
  plateNumber?: string;
  isActive: boolean;
  isOnline: boolean;
  isVerified: boolean;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  totalDeliveries: number;
  rating: number;
  balance: number;
  todayEarnings: number;
  currentLat?: number;
  currentLng?: number;
  createdAt: Date;
  lastDeliveryAt?: Date;
}
```

#### Detaylı Profil Görünümü
- **Temel Bilgiler**: Ad, email, telefon, TC No
- **Araç Bilgileri**: Tip, plaka
- **Kimlik Doğrulama**: Ön/arka kimlik, ehliyet
- **Banka Bilgileri**: IBAN, hesap sahibi, banka adı
- **İstatistikler**: Toplam teslimat, kazanç, puan
- **Teslimat Geçmişi**: Tüm teslimatlar detaylı
- **Finansal Geçmiş**: Kazançlar, ödemeler, bakiye
- **Konum Geçmişi**: Son konumlar ve rota
- **Aktivite Logu**: Çevrimiçi/çevrimdışı geçmişi

#### Admin İşlemleri
```typescript
// Admin Kurye İşlemleri
interface AdminCourierActions {
  // Onay/Red
  approveVerification(userId: string, notes?: string): Promise<void>;
  rejectVerification(userId: string, reason: string): Promise<void>;
  
  // Durum Değişiklikleri
  activateAccount(userId: string): Promise<void>;
  deactivateAccount(userId: string, reason: string): Promise<void>;
  banAccount(userId: string, reason: string, duration?: number): Promise<void>;
  forceOffline(userId: string, reason: string): Promise<void>;
  
  // Bilgi Düzenleme
  updateProfile(userId: string, data: Partial<Courier>): Promise<void>;
  updateVehicleInfo(userId: string, vehicleType: string, plateNumber: string): Promise<void>;
  updateBankInfo(userId: string, bankInfo: BankInfo): Promise<void>;
  
  // Finansal İşlemler
  adjustBalance(userId: string, amount: number, reason: string): Promise<void>;
  processPayout(userId: string, amount: number): Promise<void>;
  
  // Sipariş Yönetimi
  reassignOrder(orderId: string, newCourierId: string): Promise<void>;
  removeFromOrder(orderId: string, reason: string): Promise<void>;
}
```

---

## 📦 SİPARİŞ YÖNETİMİ

### Sipariş Listesi ve Filtreleme

```typescript
interface OrderFilter {
  status: 'all' | OrderStatus;
  paymentStatus: 'all' | PaymentStatus;
  dateRange: { from: Date; to: Date };
  floweristId?: string;
  courierId?: string;
  minAmount?: number;
  maxAmount?: number;
  search: string; // Sipariş no, müşteri adı, telefon
  sortBy: 'createdAt' | 'deliveryDate' | 'totalAmount' | 'status';
}

interface AdminOrderListItem extends Order {
  // Ek admin bilgileri
  floweristEmail: string;
  floweristPhone: string;
  courierEmail?: string;
  courierPhone?: string;
  platformCommission: number;
  iyzicoCommission: number;
  netRevenue: number;
}
```

### Detaylı Sipariş Görünümü

#### Sipariş Bilgileri
- **Temel**: Sipariş no, durum, ödeme durumu
- **Çiçekçi**: Ad, dükkan, telefon, konum
- **Kurye**: Ad, telefon, araç, konum
- **Müşteri**: Ad, telefon, teslimat adresi
- **Ürünler**: Liste, fotoğraflar
- **Zaman**: Oluşturma, atama, teslim alma, teslim
- **Finansal**: Teklif, komisyonlar, net tutarlar

#### Canlı Takip
- **Harita Görünümü**: Dükkan, kurye, teslimat noktası
- **Rota**: Planlanan ve gerçekleşen rota
- **Konum Geçmişi**: Kurye hareketleri zaman çizelgesi
- **ETA**: Tahmini varış süresi

#### Teklif Yönetimi
```typescript
interface AdminBidManagement {
  // Tüm teklifleri görüntüle
  viewAllBids(orderId: string): Promise<CourierBid[]>;
  
  // Teklif detayları
  getBidDetails(bidId: string): Promise<{
    bid: CourierBid;
    courier: Courier;
    costBreakdown: CostBreakdown;
  }>;
  
  // Manuel müdahale
  acceptBid(bidId: string, reason: string): Promise<void>;
  rejectBid(bidId: string, reason: string): Promise<void>;
  
  // Yeni teklif oluştur (acil durum)
  createManualBid(orderId: string, courierId: string, amount: number): Promise<void>;
}
```

#### Admin Sipariş İşlemleri
```typescript
interface AdminOrderActions {
  // Durum Değişiklikleri
  updateStatus(orderId: string, status: OrderStatus, reason: string): Promise<void>;
  forceComplete(orderId: string, reason: string): Promise<void>;
  cancelOrder(orderId: string, reason: string, refundAmount?: number): Promise<void>;
  
  // Atama İşlemleri
  assignCourier(orderId: string, courierId: string, deliveryFee: number): Promise<void>;
  reassignCourier(orderId: string, newCourierId: string, reason: string): Promise<void>;
  removeCourier(orderId: string, reason: string): Promise<void>;
  
  // Bilgi Düzenleme
  updateOrderDetails(orderId: string, data: Partial<Order>): Promise<void>;
  updateDeliveryAddress(orderId: string, address: string, lat: number, lng: number): Promise<void>;
  updateDeliveryTime(orderId: string, date: Date, timeSlot: string): Promise<void>;
  
  // Finansal İşlemler
  adjustDeliveryFee(orderId: string, newFee: number, reason: string): Promise<void>;
  processRefund(orderId: string, amount: number, reason: string): Promise<void>;
  
  // İletişim
  notifyFlowerist(orderId: string, message: string): Promise<void>;
  notifyCourier(orderId: string, message: string): Promise<void>;
  notifyCustomer(orderId: string, message: string): Promise<void>;
}
```

### Toplu İşlemler
```typescript
interface BulkOrderOperations {
  // Toplu durum güncelleme
  bulkUpdateStatus(orderIds: string[], status: OrderStatus): Promise<void>;
  
  // Toplu iptal
  bulkCancel(orderIds: string[], reason: string): Promise<void>;
  
  // Toplu bildirim
  bulkNotify(orderIds: string[], message: string): Promise<void>;
  
  // Toplu export
  exportOrders(filter: OrderFilter, format: 'csv' | 'excel' | 'pdf'): Promise<Blob>;
}
```

---

## 💰 FİNANSAL YÖNETİM

### Gelir ve Komisyon Takibi

#### Komisyon Sistemi Özeti
```typescript
// Mevcut Komisyon Yapısı
const COMMISSION_RATES = {
  COURIER: 0.20,      // %20 kuryeden
  FLOWERIST: 0.20,    // %20 çiçekçiden
  TOTAL_PLATFORM: 0.40, // %40 toplam platform
  IYZICO: 0.0299,     // %2.99 iyzico
  IYZICO_FIXED: 0.25  // ₺0.25 sabit
};

interface CommissionBreakdown {
  orderId: string;
  orderNumber: string;
  bidAmount: number;
  
  // Kurye
  courierGross: number;      // Teklif tutarı
  courierCommission: number; // %20 kesinti
  courierNet: number;        // Net kazanç
  
  // Çiçekçi
  floweristPayment: number;     // Teklif + %20
  floweristCommission: number;  // %20 komisyon
  iyzicoFee: number;           // iyzico ücreti
  floweristTotal: number;      // Toplam ödeme
  
  // Platform
  platformCommission: number;  // %40 toplam
  platformNet: number;         // iyzico sonrası net
}
```

#### Finansal Dashboard
```typescript
interface FinancialDashboard {
  // Günlük Özet
  today: {
    totalOrders: number;
    totalRevenue: number;
    platformCommission: number;
    iyzicoFees: number;
    netRevenue: number;
    courierPayouts: number;
  };
  
  // Aylık Özet
  monthly: {
    totalOrders: number;
    totalRevenue: number;
    platformCommission: number;
    iyzicoFees: number;
    netRevenue: number;
    courierPayouts: number;
    floweristPayments: number;
  };
  
  // Bekleyen İşlemler
  pending: {
    pendingPayments: number;
    pendingPayouts: number;
    pendingRefunds: number;
  };
  
  // Cüzdan Durumu
  wallets: {
    totalFloweristBalance: number;
    totalCourierBalance: number;
    platformBalance: number;
  };
}
```

### Ödeme Yönetimi

#### Çiçekçi Ödemeleri
```typescript
interface FloweristPaymentManagement {
  // Ödeme Listesi
  listPayments(filter: {
    floweristId?: string;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    dateRange: { from: Date; to: Date };
  }): Promise<Payment[]>;
  
  // Ödeme Detayı
  getPaymentDetails(paymentId: string): Promise<{
    payment: Payment;
    order: Order;
    flowerist: Flowerist;
    breakdown: CommissionBreakdown;
    iyzicoResponse: any;
  }>;
  
  // Manuel İşlemler
  processManualPayment(orderId: string, amount: number, method: string): Promise<void>;
  refundPayment(paymentId: string, amount: number, reason: string): Promise<void>;
  cancelPayment(paymentId: string, reason: string): Promise<void>;
}
```

#### Kurye Ödemeleri
```typescript
interface CourierPayoutManagement {
  // Ödeme Listesi
  listPayouts(filter: {
    courierId?: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    dateRange: { from: Date; to: Date };
  }): Promise<Payout[]>;
  
  // Toplu Ödeme
  processBulkPayout(courierIds: string[]): Promise<{
    successful: string[];
    failed: { courierId: string; reason: string }[];
  }>;
  
  // Manuel Ödeme
  processManualPayout(courierId: string, amount: number, method: string): Promise<void>;
  
  // Ödeme Onayı
  approvePayout(payoutId: string): Promise<void>;
  rejectPayout(payoutId: string, reason: string): Promise<void>;
}
```

### Cüzdan Yönetimi
```typescript
interface WalletManagement {
  // Kullanıcı Cüzdanı
  getUserWallet(userId: string): Promise<{
    balance: number;
    walletBalance: number;
    pendingAmount: number;
    totalEarnings: number;
    totalSpent: number;
    transactions: WalletTransaction[];
  }>;
  
  // Bakiye İşlemleri
  adjustBalance(userId: string, amount: number, type: 'add' | 'deduct', reason: string): Promise<void>;
  transferBalance(fromUserId: string, toUserId: string, amount: number, reason: string): Promise<void>;
  freezeWallet(userId: string, reason: string): Promise<void>;
  unfreezeWallet(userId: string): Promise<void>;
  
  // İşlem Geçmişi
  getTransactionHistory(userId: string, filter: {
    type?: 'credit' | 'debit';
    dateRange: { from: Date; to: Date };
  }): Promise<WalletTransaction[]>;
  
  // Toplu İşlemler
  bulkAdjustBalance(adjustments: Array<{
    userId: string;
    amount: number;
    reason: string;
  }>): Promise<void>;
}
```

### İade ve İptal Yönetimi
```typescript
interface RefundManagement {
  // İade Listesi
  listRefunds(filter: {
    status: 'pending' | 'processing' | 'completed' | 'failed';
    dateRange: { from: Date; to: Date };
  }): Promise<Refund[]>;
  
  // İade İşlemi
  processRefund(orderId: string, data: {
    amount: number;
    reason: string;
    refundTo: 'wallet' | 'card';
    notifyUser: boolean;
  }): Promise<void>;
  
  // Kısmi İade
  processPartialRefund(orderId: string, amount: number, reason: string): Promise<void>;
  
  // İade Onayı
  approveRefund(refundId: string): Promise<void>;
  rejectRefund(refundId: string, reason: string): Promise<void>;
}
```

### Finansal Raporlar
```typescript
interface FinancialReports {
  // Gelir Raporu
  generateRevenueReport(period: 'daily' | 'weekly' | 'monthly' | 'yearly', date: Date): Promise<{
    totalRevenue: number;
    platformCommission: number;
    iyzicoFees: number;
    netRevenue: number;
    orderCount: number;
    averageOrderValue: number;
    chart: ChartData;
  }>;
  
  // Komisyon Raporu
  generateCommissionReport(period: string, date: Date): Promise<{
    courierCommissions: number;
    floweristCommissions: number;
    totalCommissions: number;
    commissionRate: number;
    breakdown: CommissionBreakdown[];
  }>;
  
  // Kullanıcı Bazlı Rapor
  generateUserFinancialReport(userId: string, dateRange: { from: Date; to: Date }): Promise<{
    totalOrders: number;
    totalAmount: number;
    totalCommission: number;
    averageOrderValue: number;
    transactions: Transaction[];
  }>;
  
  // Export
  exportReport(reportType: string, format: 'csv' | 'excel' | 'pdf'): Promise<Blob>;
}
```

---

## 🗺️ CANLI TAKİP SİSTEMİ

### Harita Görünümü

#### Genel Harita
```typescript
interface LiveMapView {
  // Tüm aktif kuryeler
  activeCouriers: Array<{
    courierId: string;
    name: string;
    location: { lat: number; lng: number };
    status: 'idle' | 'on_delivery' | 'returning';
    currentOrderId?: string;
    lastUpdate: Date;
  }>;
  
  // Tüm aktif siparişler
  activeOrders: Array<{
    orderId: string;
    orderNumber: string;
    status: OrderStatus;
    pickupLocation: { lat: number; lng: number };
    deliveryLocation: { lat: number; lng: number };
    courierLocation?: { lat: number; lng: number };
    estimatedTime?: number;
  }>;
  
  // Bölge istatistikleri
  regionStats: Array<{
    region: string;
    activeOrders: number;
    availableCouriers: number;
    averageDeliveryTime: number;
  }>;
}
```

#### Sipariş Bazlı Takip
```typescript
interface OrderTracking {
  // Sipariş rotası
  getOrderRoute(orderId: string): Promise<{
    pickup: Location;
    delivery: Location;
    courierCurrent?: Location;
    plannedRoute: Location[];
    actualRoute: Location[];
    distance: number;
    estimatedTime: number;
    actualTime?: number;
  }>;
  
  // Konum geçmişi
  getLocationHistory(orderId: string): Promise<Array<{
    location: Location;
    timestamp: Date;
    speed?: number;
    accuracy?: number;
  }>>;
  
  // Canlı güncelleme
  subscribeToOrderLocation(orderId: string, callback: (location: Location) => void): () => void;
}
```

#### Kurye Bazlı Takip
```typescript
interface CourierTracking {
  // Kurye konumu
  getCourierLocation(courierId: string): Promise<{
    current: Location;
    lastUpdate: Date;
    accuracy: number;
    speed?: number;
  }>;
  
  // Kurye geçmişi
  getCourierHistory(courierId: string, dateRange: { from: Date; to: Date }): Promise<Array<{
    location: Location;
    timestamp: Date;
    orderId?: string;
    activity: 'idle' | 'moving' | 'delivering';
  }>>;
  
  // Canlı takip
  subscribeToCourer(courierId: string, callback: (data: any) => void): () => void;
}
```

### Performans Analizi
```typescript
interface DeliveryPerformance {
  // Teslimat süreleri
  analyzeDeliveryTimes(dateRange: { from: Date; to: Date }): Promise<{
    average: number;
    median: number;
    fastest: number;
    slowest: number;
    distribution: { range: string; count: number }[];
  }>;
  
  // Rota verimliliği
  analyzeRouteEfficiency(courierId: string): Promise<{
    totalDistance: number;
    totalTime: number;
    averageSpeed: number;
    optimalRouteComparison: number;
    fuelEfficiency?: number;
  }>;
  
  // Bölge analizi
  analyzeRegionPerformance(): Promise<Array<{
    region: string;
    orderCount: number;
    averageDeliveryTime: number;
    courierCount: number;
    successRate: number;
  }>>;
}
```

---

## 🔔 BİLDİRİM VE İLETİŞİM

### Bildirim Yönetimi

#### Sistem Bildirimleri
```typescript
interface NotificationManagement {
  // Tekil bildirim
  sendNotification(data: {
    userId: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    priority: 'low' | 'normal' | 'high' | 'urgent';
    data?: any;
  }): Promise<void>;
  
  // Toplu bildirim
  sendBulkNotification(data: {
    userIds: string[];
    title: string;
    message: string;
    type: string;
  }): Promise<void>;
  
  // Rol bazlı bildirim
  sendRoleNotification(data: {
    role: 'flowerist' | 'courier';
    title: string;
    message: string;
    filter?: any;
  }): Promise<void>;
  
  // Zamanlı bildirim
  scheduleNotification(data: {
    userId: string;
    title: string;
    message: string;
    scheduledAt: Date;
  }): Promise<void>;
}
```

#### Push Notification Yönetimi
```typescript
interface PushNotificationManagement {
  // FCM token yönetimi
  listUserTokens(userId: string): Promise<string[]>;
  removeInvalidTokens(): Promise<number>;
  
  // Test bildirimi
  sendTestNotification(userId: string): Promise<boolean>;
  
  // Bildirim istatistikleri
  getNotificationStats(): Promise<{
    totalSent: number;
    delivered: number;
    failed: number;
    opened: number;
    deliveryRate: number;
    openRate: number;
  }>;
}
```

### Mesajlaşma Sistemi

#### Sohbet Yönetimi
```typescript
interface ChatManagement {
  // Tüm konuşmalar
  listConversations(filter: {
    status: 'active' | 'archived' | 'flagged';
    search?: string;
  }): Promise<Conversation[]>;
  
  // Konuşma detayı
  getConversation(conversationId: string): Promise<{
    conversation: Conversation;
    messages: Message[];
    participants: User[];
  }>;
  
  // Mesaj gönder (admin olarak)
  sendAdminMessage(conversationId: string, message: string): Promise<void>;
  
  // Konuşma yönetimi
  flagConversation(conversationId: string, reason: string): Promise<void>;
  archiveConversation(conversationId: string): Promise<void>;
  deleteConversation(conversationId: string): Promise<void>;
  
  // Mesaj moderasyonu
  deleteMessage(messageId: string, reason: string): Promise<void>;
  editMessage(messageId: string, newContent: string): Promise<void>;
}
```

### Email Yönetimi
```typescript
interface EmailManagement {
  // Tekil email
  sendEmail(data: {
    to: string;
    subject: string;
    body: string;
    template?: string;
    attachments?: File[];
  }): Promise<void>;
  
  // Toplu email
  sendBulkEmail(data: {
    recipients: string[];
    subject: string;
    body: string;
    template?: string;
  }): Promise<void>;
  
  // Şablon yönetimi
  listEmailTemplates(): Promise<EmailTemplate[]>;
  createEmailTemplate(template: EmailTemplate): Promise<void>;
  updateEmailTemplate(id: string, template: Partial<EmailTemplate>): Promise<void>;
  
  // Email geçmişi
  getEmailHistory(userId: string): Promise<Email[]>;
}
```

---

## ⚙️ SİSTEM AYARLARI

### Platform Ayarları

#### Komisyon Ayarları
```typescript
interface CommissionSettings {
  courierCommissionRate: number;    // %20
  floweristCommissionRate: number;  // %20
  minimumOrderAmount: number;
  maximumOrderAmount: number;
  minimumDeliveryFee: number;
  maximumDeliveryFee: number;
  
  // Dinamik komisyon (gelecek)
  enableDynamicCommission: boolean;
  peakHourMultiplier?: number;
  distanceBasedCommission?: boolean;
}
```

#### Ödeme Ayarları
```typescript
interface PaymentSettings {
  // iyzico
  iyzicoApiKey: string;
  iyzicoSecretKey: string;
  iyzicoBaseUrl: string;
  
  // Ödeme limitleri
  minimumPaymentAmount: number;
  maximumPaymentAmount: number;
  
  // Otomatik ödeme
  autoPayoutEnabled: boolean;
  autoPayoutThreshold: number;
  autoPayoutSchedule: 'daily' | 'weekly' | 'monthly';
  
  // İade politikası
  refundEnabled: boolean;
  refundTimeLimit: number; // saat
  partialRefundEnabled: boolean;
}
```

#### Sipariş Ayarları
```typescript
interface OrderSettings {
  // Zaman limitleri
  bidTimeLimit: number;              // Teklif süresi (dakika)
  pickupTimeLimit: number;           // Teslim alma süresi (dakika)
  deliveryTimeLimit: number;         // Teslimat süresi (dakika)
  
  // Otomatik işlemler
  autoAssignEnabled: boolean;        // Otomatik atama
  autoAssignDelay: number;           // Otomatik atama gecikmesi (dakika)
  autoCancelEnabled: boolean;        // Otomatik iptal
  autoCancelDelay: number;           // Otomatik iptal gecikmesi (saat)
  
  // Bildirimler
  notifyOnNewOrder: boolean;
  notifyOnBidReceived: boolean;
  notifyOnStatusChange: boolean;
  
  // Kısıtlamalar
  maxActiveOrdersPerFlowerist: number;
  maxActiveOrdersPerCourier: number;
  minDistanceForDelivery: number;    // km
  maxDistanceForDelivery: number;    // km
}
```

#### Kullanıcı Ayarları
```typescript
interface UserSettings {
  // Kayıt
  requireEmailVerification: boolean;
  requirePhoneVerification: boolean;
  requireIdVerification: boolean;
  
  // Onay süreci
  autoApproveFlowerists: boolean;
  autoApproveCouriers: boolean;
  manualVerificationRequired: boolean;
  
  // Kısıtlamalar
  minimumAge: number;
  allowedVehicleTypes: string[];
  requiredDocuments: string[];
  
  // Güvenlik
  enableTwoFactorAuth: boolean;
  sessionTimeout: number;           // dakika
  maxLoginAttempts: number;
  lockoutDuration: number;          // dakika
}
```

### Bildirim Ayarları
```typescript
interface NotificationSettings {
  // Push notifications
  fcmEnabled: boolean;
  fcmServerKey: string;
  
  // Email
  emailEnabled: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  
  // SMS
  smsEnabled: boolean;
  smsProvider: string;
  smsApiKey: string;
  
  // Bildirim tercihleri
  notifyOnNewOrder: boolean;
  notifyOnOrderAssigned: boolean;
  notifyOnOrderPickedUp: boolean;
  notifyOnOrderDelivered: boolean;
  notifyOnPaymentReceived: boolean;
  notifyOnPayoutProcessed: boolean;
}
```

### Firebase Ayarları
```typescript
interface FirebaseSettings {
  // Kullanım limitleri
  dailyReadLimit: number;
  dailyWriteLimit: number;
  enableOptimization: boolean;
  
  // Cache ayarları
  cacheEnabled: boolean;
  cacheDuration: number;            // dakika
  
  // Sync ayarları
  syncInterval: number;             // saniye
  offlineQueueEnabled: boolean;
  maxOfflineQueueSize: number;
  
  // İzleme
  enableMonitoring: boolean;
  alertThreshold: number;           // %
  alertEmail: string;
}
```

---

## 🔒 GÜVENLİK VE DENETİM

### Güvenlik Yönetimi

#### Erişim Kontrolü
```typescript
interface AccessControl {
  // IP kısıtlama
  allowedIPs: string[];
  blockedIPs: string[];
  enableIPWhitelist: boolean;
  
  // Oturum yönetimi
  activeSessions: Array<{
    userId: string;
    sessionId: string;
    ipAddress: string;
    userAgent: string;
    loginAt: Date;
    lastActivity: Date;
  }>;
  
  // İşlemler
  terminateSession(sessionId: string): Promise<void>;
  terminateAllUserSessions(userId: string): Promise<void>;
  blockIP(ip: string, reason: string): Promise<void>;
  unblockIP(ip: string): Promise<void>;
}
```

#### Denetim Logu
```typescript
interface AuditLog {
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

interface AuditManagement {
  // Log sorgulama
  queryLogs(filter: {
    userId?: string;
    action?: string;
    resource?: string;
    dateRange: { from: Date; to: Date };
    success?: boolean;
  }): Promise<AuditLog[]>;
  
  // Log detayı
  getLogDetails(logId: string): Promise<AuditLog>;
  
  // Export
  exportLogs(filter: any, format: 'csv' | 'json'): Promise<Blob>;
  
  // Temizleme
  cleanOldLogs(olderThan: Date): Promise<number>;
}
```

### Hata İzleme
```typescript
interface ErrorMonitoring {
  // Hata listesi
  listErrors(filter: {
    severity: 'low' | 'medium' | 'high' | 'critical';
    status: 'new' | 'investigating' | 'resolved';
    dateRange: { from: Date; to: Date };
  }): Promise<Error[]>;
  
  // Hata detayı
  getErrorDetails(errorId: string): Promise<{
    error: Error;
    stackTrace: string;
    context: any;
    affectedUsers: number;
    occurrences: number;
    firstSeen: Date;
    lastSeen: Date;
  }>;
  
  // Hata yönetimi
  markAsResolved(errorId: string, resolution: string): Promise<void>;
  assignError(errorId: string, assigneeId: string): Promise<void>;
  
  // Uyarılar
  configureAlerts(config: {
    errorThreshold: number;
    notifyEmail: string;
    notifySlack?: string;
  }): Promise<void>;
}
```

### Performans İzleme
```typescript
interface PerformanceMonitoring {
  // Sistem metrikleri
  getSystemMetrics(): Promise<{
    cpu: number;
    memory: number;
    disk: number;
    network: {
      incoming: number;
      outgoing: number;
    };
  }>;
  
  // Firebase kullanımı
  getFirebaseUsage(): Promise<{
    reads: { today: number; monthly: number; limit: number };
    writes: { today: number; monthly: number; limit: number };
    storage: { used: number; limit: number };
    bandwidth: { used: number; limit: number };
  }>;
  
  // API performansı
  getAPIPerformance(): Promise<{
    averageResponseTime: number;
    requestsPerMinute: number;
    errorRate: number;
    slowestEndpoints: Array<{
      endpoint: string;
      averageTime: number;
      calls: number;
    }>;
  }>;
  
  // Kullanıcı deneyimi
  getUserExperience(): Promise<{
    averageLoadTime: number;
    bounceRate: number;
    activeUsers: number;
    sessionDuration: number;
  }>;
}
```

---

## 📱 KULLANICI ARAYÜZÜ TASARIMI

### Dashboard Layout
```typescript
interface AdminDashboardLayout {
  // Üst Bar
  topBar: {
    logo: string;
    searchBar: boolean;
    notifications: boolean;
    userMenu: boolean;
    quickActions: string[];
  };
  
  // Sol Sidebar
  sidebar: {
    sections: Array<{
      title: string;
      icon: string;
      items: Array<{
        label: string;
        path: string;
        badge?: number;
        icon: string;
      }>;
    }>;
  };
  
  // Ana İçerik
  mainContent: {
    breadcrumbs: boolean;
    pageTitle: boolean;
    filters: boolean;
    actions: boolean;
  };
  
  // Sağ Panel (opsiyonel)
  rightPanel?: {
    liveActivity: boolean;
    quickStats: boolean;
    recentActions: boolean;
  };
}
```

### Menü Yapısı
```
📊 Dashboard
   ├─ Genel Bakış
   ├─ Canlı Harita
   └─ Analitik

👥 Kullanıcılar
   ├─ Çiçekçiler
   │  ├─ Tümü
   │  ├─ Onay Bekleyenler
   │  └─ Engellenenler
   ├─ Kuryeler
   │  ├─ Tümü
   │  ├─ Çevrimiçi
   │  ├─ Onay Bekleyenler
   │  └─ Engellenenler
   └─ Adminler

📦 Siparişler
   ├─ Tüm Siparişler
   ├─ Aktif Siparişler
   ├─ Bekleyen Siparişler
   ├─ Tamamlanan
   ├─ İptal Edilen
   └─ Canlı Takip

💰 Finansal
   ├─ Genel Bakış
   ├─ Ödemeler
   │  ├─ Çiçekçi Ödemeleri
   │  └─ Kurye Ödemeleri
   ├─ Cüzdanlar
   ├─ İadeler
   ├─ Komisyonlar
   └─ Raporlar

🗺️ Canlı Takip
   ├─ Harita Görünümü
   ├─ Aktif Kuryeler
   ├─ Aktif Siparişler
   └─ Rota Analizi

🔔 İletişim
   ├─ Bildirimler
   │  ├─ Gönder
   │  ├─ Geçmiş
   │  └─ Şablonlar
   ├─ Mesajlar
   └─ Email

⚙️ Ayarlar
   ├─ Platform Ayarları
   ├─ Komisyon Ayarları
   ├─ Ödeme Ayarları
   ├─ Bildirim Ayarları
   └─ Firebase Ayarları

🔒 Güvenlik
   ├─ Erişim Kontrolü
   ├─ Denetim Logu
   ├─ Hata İzleme
   └─ Performans

📊 Raporlar
   ├─ Gelir Raporları
   ├─ Kullanıcı Raporları
   ├─ Sipariş Raporları
   └─ Performans Raporları
```

### Önemli Ekranlar

#### 1. Ana Dashboard
- **Üst Metrikler**: 4 büyük kart (Aktif Sipariş, Çevrimiçi Kurye, Günlük Gelir, Başarı Oranı)
- **Grafikler**: Sipariş trendi, gelir grafiği
- **Canlı Aktivite**: Son 20 işlem akışı
- **Harita**: Küçük harita önizlemesi
- **Hızlı Erişim**: Sık kullanılan işlemler

#### 2. Sipariş Detay Sayfası
- **Sol Panel**: Sipariş bilgileri, durum geçmişi
- **Orta Panel**: Harita ve rota
- **Sağ Panel**: İşlemler ve notlar
- **Alt Panel**: Finansal detaylar, komisyon breakdown

#### 3. Kullanıcı Profil Sayfası
- **Üst Bölüm**: Profil özeti, durum, hızlı işlemler
- **Sekmeler**: 
  - Genel Bilgiler
  - Siparişler/Teslimatlar
  - Finansal Geçmiş
  - Aktivite Logu
  - Doğrulama Belgeleri
  - İstatistikler

#### 4. Canlı Harita
- **Tam Ekran Harita**: Tüm kuryeler ve siparişler
- **Sol Panel**: Filtreler ve liste
- **Sağ Panel**: Seçili sipariş/kurye detayı
- **Alt Panel**: İstatistikler

#### 5. Finansal Dashboard
- **Üst Metrikler**: Günlük/aylık gelir, komisyon, net
- **Grafikler**: Gelir trendi, komisyon dağılımı
- **Tablolar**: Son ödemeler, bekleyen işlemler
- **Hızlı İşlemler**: Ödeme onayla, iade yap

---

## 🚀 UYGULAMA PLANI

### Faz 1: Temel Admin Yapısı (1-2 Gün)
1. **Admin Rol Sistemi**
   - User type'a 'admin' ekle
   - Firebase rules güncelle
   - Admin authentication

2. **Temel Dashboard**
   - Layout ve menü yapısı
   - Ana dashboard metrikleri
   - Navigasyon sistemi

3. **Kullanıcı Listeleme**
   - Çiçekçi listesi
   - Kurye listesi
   - Temel filtreleme

### Faz 2: Sipariş ve Finansal Yönetim (2-3 Gün)
1. **Sipariş Yönetimi**
   - Sipariş listesi ve detay
   - Durum güncelleme
   - İptal ve iade işlemleri

2. **Finansal Dashboard**
   - Gelir metrikleri
   - Komisyon hesaplamaları
   - Ödeme yönetimi

3. **Cüzdan İşlemleri**
   - Bakiye görüntüleme
   - Manuel düzeltme
   - İşlem geçmişi

### Faz 3: Canlı Takip ve İletişim (2 Gün)
1. **Canlı Harita**
   - Kurye konumları
   - Sipariş rotaları
   - Gerçek zamanlı güncelleme

2. **Bildirim Sistemi**
   - Tekil/toplu bildirim
   - Push notification
   - Email gönderimi

3. **Mesajlaşma**
   - Sohbet görüntüleme
   - Admin mesaj gönderme

### Faz 4: Ayarlar ve Güvenlik (1-2 Gün)
1. **Sistem Ayarları**
   - Komisyon ayarları
   - Ödeme ayarları
   - Platform ayarları

2. **Güvenlik**
   - Denetim logu
   - Erişim kontrolü
   - Hata izleme

3. **Raporlama**
   - Finansal raporlar
   - Kullanıcı raporları
   - Export işlemleri

---

## 📝 TEKNİK DETAYLAR

### Yeni Servisler

#### 1. Admin Service
```typescript
// src/services/adminService.ts
export const adminService = {
  // Dashboard
  getDashboardMetrics(): Promise<DashboardMetrics>;
  getLiveActivity(limit: number): Promise<Activity[]>;
  
  // Kullanıcı Yönetimi
  listUsers(role: UserRole, filter: any): Promise<User[]>;
  getUserDetails(userId: string): Promise<UserDetails>;
  updateUser(userId: string, data: any): Promise<void>;
  verifyUser(userId: string, approved: boolean): Promise<void>;
  banUser(userId: string, reason: string): Promise<void>;
  
  // Sipariş Yönetimi
  listOrders(filter: OrderFilter): Promise<Order[]>;
  getOrderDetails(orderId: string): Promise<OrderDetails>;
  updateOrder(orderId: string, data: any): Promise<void>;
  cancelOrder(orderId: string, reason: string): Promise<void>;
  reassignOrder(orderId: string, courierId: string): Promise<void>;
  
  // Finansal
  getFinancialDashboard(): Promise<FinancialDashboard>;
  processRefund(orderId: string, amount: number): Promise<void>;
  adjustBalance(userId: string, amount: number): Promise<void>;
  
  // Bildirim
  sendNotification(data: NotificationData): Promise<void>;
  sendBulkNotification(data: BulkNotificationData): Promise<void>;
  
  // Ayarlar
  getSettings(): Promise<Settings>;
  updateSettings(settings: Partial<Settings>): Promise<void>;
  
  // Denetim
  getAuditLogs(filter: any): Promise<AuditLog[]>;
  getErrorLogs(filter: any): Promise<ErrorLog[]>;
};
```

#### 2. Analytics Service
```typescript
// src/services/analyticsService.ts
export const analyticsService = {
  // Sipariş analitiği
  getOrderAnalytics(period: string): Promise<OrderAnalytics>;
  getOrderTrends(dateRange: DateRange): Promise<TrendData>;
  
  // Kullanıcı analitiği
  getUserAnalytics(): Promise<UserAnalytics>;
  getUserGrowth(period: string): Promise<GrowthData>;
  
  // Finansal analitik
  getRevenueAnalytics(period: string): Promise<RevenueAnalytics>;
  getCommissionBreakdown(period: string): Promise<CommissionData>;
  
  // Performans analitiği
  getDeliveryPerformance(): Promise<PerformanceData>;
  getCourierPerformance(courierId?: string): Promise<CourierPerformance>;
  
  // Bölge analitiği
  getRegionAnalytics(): Promise<RegionData>;
  getHeatmapData(): Promise<HeatmapData>;
};
```

### Yeni Componentler

#### 1. Admin Layout
```typescript
// src/components/admin/AdminLayout.tsx
export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">
        <AdminTopBar />
        <div className="admin-content">
          {children}
        </div>
      </div>
      <AdminRightPanel />
    </div>
  );
}
```

#### 2. Dashboard Components
```typescript
// src/components/admin/dashboard/
- MetricCard.tsx          // Metrik kartları
- LiveActivityFeed.tsx    // Canlı aktivite akışı
- RevenueChart.tsx        // Gelir grafiği
- OrderTrendChart.tsx     // Sipariş trendi
- QuickActions.tsx        // Hızlı işlemler
- MiniMap.tsx            // Küçük harita
```

#### 3. User Management Components
```typescript
// src/components/admin/users/
- UserList.tsx           // Kullanıcı listesi
- UserCard.tsx           // Kullanıcı kartı
- UserDetail.tsx         // Detay sayfası
- UserActions.tsx        // İşlem butonları
- VerificationModal.tsx  // Onay/red modal
- BanUserModal.tsx       // Engelleme modal
```

#### 4. Order Management Components
```typescript
// src/components/admin/orders/
- OrderList.tsx          // Sipariş listesi
- OrderCard.tsx          // Sipariş kartı
- OrderDetail.tsx        // Detay sayfası
- OrderTimeline.tsx      // Durum geçmişi
- OrderMap.tsx           // Sipariş haritası
- OrderActions.tsx       // İşlem butonları
- CancelOrderModal.tsx   // İptal modal
- RefundModal.tsx        // İade modal
```

#### 5. Financial Components
```typescript
// src/components/admin/financial/
- FinancialDashboard.tsx // Finansal dashboard
- PaymentList.tsx        // Ödeme listesi
- PayoutList.tsx         // Kurye ödemeleri
- WalletManager.tsx      // Cüzdan yönetimi
- CommissionBreakdown.tsx // Komisyon detayı
- RefundManager.tsx      // İade yönetimi
- TransactionHistory.tsx // İşlem geçmişi
```

#### 6. Live Tracking Components
```typescript
// src/components/admin/tracking/
- LiveMap.tsx            // Canlı harita
- CourierMarker.tsx      // Kurye işaretçisi
- OrderMarker.tsx        // Sipariş işaretçisi
- RoutePolyline.tsx      // Rota çizgisi
- TrackingPanel.tsx      // Takip paneli
- LocationHistory.tsx    // Konum geçmişi
```

### Firebase Collections Güncellemesi

#### Yeni Collections
```typescript
// Admin Users
admins: {
  [adminId]: {
    id: string;
    email: string;
    name: string;
    role: 'admin';
    permissions: AdminPermissions;
    createdAt: Date;
    lastLoginAt: Date;
  }
}

// Audit Logs
audit_logs: {
  [logId]: {
    id: string;
    timestamp: Date;
    userId: string;
    userRole: string;
    action: string;
    resource: string;
    resourceId: string;
    changes: any;
    ipAddress: string;
    userAgent: string;
  }
}

// System Settings
system_settings: {
  commission: CommissionSettings;
  payment: PaymentSettings;
  order: OrderSettings;
  notification: NotificationSettings;
  firebase: FirebaseSettings;
}

// Error Logs
error_logs: {
  [errorId]: {
    id: string;
    timestamp: Date;
    severity: string;
    message: string;
    stackTrace: string;
    context: any;
    userId?: string;
    resolved: boolean;
  }
}

// Analytics Data
analytics: {
  daily: {
    [date]: DailyAnalytics;
  };
  monthly: {
    [month]: MonthlyAnalytics;
  };
}
```

### Güvenlik Kuralları

#### Firebase Rules Tam Versiyonu
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // Admin tam erişim
    match /{document=**} {
      allow read, write: if isAdmin();
    }
    
    // Users - normal kullanıcılar sadece kendi verilerine erişebilir
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isOwner(userId) || isAdmin();
      allow delete: if isAdmin();
    }
    
    // Admins - sadece adminler erişebilir
    match /admins/{adminId} {
      allow read, write: if isAdmin();
    }
    
    // Audit Logs - sadece adminler okuyabilir
    match /audit_logs/{logId} {
      allow read: if isAdmin();
      allow write: if false; // Sadece server-side yazılabilir
    }
    
    // System Settings - sadece adminler
    match /system_settings/{settingId} {
      allow read: if isAdmin();
      allow write: if isAdmin();
    }
    
    // Error Logs - sadece adminler
    match /error_logs/{errorId} {
      allow read: if isAdmin();
      allow write: if false; // Sadece server-side
    }
    
    // Analytics - sadece adminler
    match /analytics/{document=**} {
      allow read: if isAdmin();
      allow write: if false; // Sadece server-side
    }
  }
}
```

---

## 🎨 UI/UX TASARIM ÖNERİLERİ

### Renk Paleti
```css
/* Admin Panel Özel Renkleri */
--admin-primary: #1e40af;      /* Koyu mavi */
--admin-secondary: #7c3aed;    /* Mor */
--admin-success: #059669;      /* Yeşil */
--admin-warning: #d97706;      /* Turuncu */
--admin-danger: #dc2626;       /* Kırmızı */
--admin-info: #0891b2;         /* Cyan */

/* Arka Plan */
--admin-bg: #f8fafc;           /* Açık gri */
--admin-surface: #ffffff;      /* Beyaz */
--admin-border: #e2e8f0;       /* Açık gri border */

/* Metin */
--admin-text: #1e293b;         /* Koyu gri */
--admin-text-muted: #64748b;   /* Orta gri */
```

### Tipografi
```css
/* Başlıklar */
.admin-h1 { font-size: 2rem; font-weight: 700; }
.admin-h2 { font-size: 1.5rem; font-weight: 600; }
.admin-h3 { font-size: 1.25rem; font-weight: 600; }

/* Metrikler */
.admin-metric-value { font-size: 2.5rem; font-weight: 700; }
.admin-metric-label { font-size: 0.875rem; font-weight: 500; }

/* Tablolar */
.admin-table-header { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
.admin-table-cell { font-size: 0.875rem; }
```

### Animasyonlar
```css
/* Hover efektleri */
.admin-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

/* Loading states */
.admin-skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s ease-in-out infinite;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Fade in */
.admin-fade-in {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
```

### Responsive Breakpoints
```css
/* Mobile First */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
@media (min-width: 1536px) { /* 2xl */ }
```

---

## 📊 PERFORMANS OPTİMİZASYONU

### Veri Yükleme Stratejisi
1. **Lazy Loading**: Sayfa bazlı veri yükleme
2. **Pagination**: Büyük listeler için sayfalama
3. **Virtual Scrolling**: Uzun listeler için
4. **Caching**: Sık kullanılan veriler cache'lenir
5. **Real-time Subscriptions**: Sadece aktif sayfalar için

### Firebase Optimizasyonu
```typescript
// Sadece gerekli alanları çek
const query = collection(db, 'orders')
  .select('id', 'orderNumber', 'status', 'totalAmount')
  .limit(50);

// Index kullan
const query = collection(db, 'orders')
  .where('status', '==', 'active')
  .orderBy('createdAt', 'desc');

// Batch operations
const batch = writeBatch(db);
orders.forEach(order => {
  batch.update(doc(db, 'orders', order.id), { status: 'cancelled' });
});
await batch.commit();
```

### Component Optimization
```typescript
// Memo kullan
export const UserCard = memo(({ user }: { user: User }) => {
  // ...
});

// useMemo ve useCallback
const filteredOrders = useMemo(() => 
  orders.filter(o => o.status === filter),
  [orders, filter]
);

const handleUpdate = useCallback((id: string) => {
  // ...
}, []);
```

---

## 🧪 TEST PLANI

### Unit Tests
```typescript
// adminService.test.ts
describe('Admin Service', () => {
  test('getDashboardMetrics returns correct data', async () => {
    const metrics = await adminService.getDashboardMetrics();
    expect(metrics).toHaveProperty('totalOrders');
    expect(metrics.totalOrders).toBeGreaterThanOrEqual(0);
  });
  
  test('verifyUser updates user status', async () => {
    await adminService.verifyUser('user123', true);
    const user = await adminService.getUserDetails('user123');
    expect(user.isVerified).toBe(true);
  });
});
```

### Integration Tests
```typescript
// admin-flow.test.ts
describe('Admin Flow', () => {
  test('complete order management flow', async () => {
    // 1. Create order
    const orderId = await createOrder(orderData);
    
    // 2. Assign courier
    await adminService.assignCourier(orderId, courierId);
    
    // 3. Update status
    await adminService.updateOrderStatus(orderId, 'delivered');
    
    // 4. Verify payment
    const order = await adminService.getOrderDetails(orderId);
    expect(order.status).toBe('delivered');
    expect(order.paymentStatus).toBe('paid');
  });
});
```

### E2E Tests
```typescript
// admin-dashboard.e2e.ts
describe('Admin Dashboard E2E', () => {
  test('admin can view and manage orders', async () => {
    await page.goto('/admin/dashboard');
    await page.click('[data-testid="orders-menu"]');
    await page.waitForSelector('[data-testid="order-list"]');
    
    const orderCount = await page.$$eval(
      '[data-testid="order-card"]',
      els => els.length
    );
    expect(orderCount).toBeGreaterThan(0);
  });
});
```

---

## 📚 DOKÜMANTASYON

### API Dokümantasyonu
Her admin fonksiyonu için:
- Açıklama
- Parametreler
- Dönüş değeri
- Örnek kullanım
- Hata durumları

### Kullanıcı Kılavuzu
- Admin paneline giriş
- Dashboard kullanımı
- Kullanıcı yönetimi
- Sipariş yönetimi
- Finansal işlemler
- Ayarlar ve konfigürasyon

### Geliştirici Dokümantasyonu
- Mimari yapı
- Servis katmanı
- Component yapısı
- State yönetimi
- Firebase entegrasyonu
- Güvenlik kuralları

---

## ✅ KONTROL LİSTESİ

### Geliştirme
- [ ] Admin rol sistemi
- [ ] Firebase rules güncelleme
- [ ] Admin servisleri
- [ ] Dashboard componentleri
- [ ] Kullanıcı yönetimi
- [ ] Sipariş yönetimi
- [ ] Finansal yönetim
- [ ] Canlı takip
- [ ] Bildirim sistemi
- [ ] Ayarlar sayfası
- [ ] Güvenlik ve denetim

### Test
- [ ] Unit testler
- [ ] Integration testler
- [ ] E2E testler
- [ ] Performans testleri
- [ ] Güvenlik testleri

### Dokümantasyon
- [ ] API dokümantasyonu
- [ ] Kullanıcı kılavuzu
- [ ] Geliştirici dokümantasyonu
- [ ] Deployment kılavuzu

### Deployment
- [ ] Firebase rules deploy
- [ ] Admin kullanıcı oluşturma
- [ ] Production build
- [ ] Monitoring kurulumu
- [ ] Backup sistemi

---

## 🎯 ÖNCELİK SIRASI

### Yüksek Öncelik (İlk Hafta)
1. ✅ Admin rol ve authentication
2. ✅ Temel dashboard
3. ✅ Kullanıcı listeleme ve detay
4. ✅ Sipariş listeleme ve detay
5. ✅ Temel finansal görünüm

### Orta Öncelik (İkinci Hafta)
6. ✅ Canlı harita ve takip
7. ✅ Bildirim gönderme
8. ✅ Ödeme yönetimi
9. ✅ Cüzdan işlemleri
10. ✅ Ayarlar sayfası

### Düşük Öncelik (Üçüncü Hafta)
11. ✅ Detaylı analitik
12. ✅ Raporlama sistemi
13. ✅ Denetim logu
14. ✅ Hata izleme
15. ✅ Export işlemleri

---

## 🚀 SONUÇ

Bu admin paneli sistemi ile:
- ✅ Tüm platform operasyonları tek noktadan yönetilir
- ✅ Gerçek zamanlı izleme ve müdahale imkanı
- ✅ Detaylı finansal kontrol ve raporlama
- ✅ Kullanıcı ve sipariş yönetimi tam yetkili
- ✅ Güvenli ve denetlenebilir sistem
- ✅ Ölçeklenebilir ve genişletilebilir yapı

**Tahmini Geliştirme Süresi**: 2-3 hafta
**Gerekli Kaynaklar**: 1-2 geliştirici
**Teknoloji Stack**: React, TypeScript, Firebase, Tailwind CSS

---

## 📞 DESTEK VE İLETİŞİM

Sorularınız için:
- 📧 Email: admin@cicekurye.com
- 💬 Slack: #admin-panel-dev
- 📚 Docs: docs.cicekurye.com/admin

---

**Son Güncelleme**: 24 Şubat 2026
**Versiyon**: 1.0.0
**Durum**: ✅ Analiz Tamamlandı - Geliştirmeye Hazır
