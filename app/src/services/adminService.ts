import type { 
  User, 
  Flowerist, 
  Courier, 
  Order, 
  OrderStatus,
  Admin 
} from '@/types';
import type {
  DashboardMetrics,
  Activity,
  AuditLog,
  SystemSettings,
  FinancialDashboard,
  WalletTransaction
} from '@/types/admin';
import { 
  db,
  queryDocuments,
  getDocument,
  updateDocument,
  createDocument,
  deleteDocument,
  convertTimestamp
} from '@/lib/firebase';
import { collection, query, where, orderBy, limit, getDocs, Timestamp, deleteDoc, doc } from 'firebase/firestore';

const isFirebaseConfigured = !!db;

console.log('🔍 AdminService yüklendi');
console.log('📊 isFirebaseConfigured:', isFirebaseConfigured);
console.log('📊 db:', !!db);

export const adminService = {
  // ==================== DASHBOARD ====================
  
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    if (!isFirebaseConfigured) {
      console.warn('⚠️ Firebase yapılandırılmamış - mock data döndürülüyor');
      return {
        totalOrders: 0, activeOrders: 0, pendingOrders: 0, completedToday: 0, cancelledToday: 0,
        totalFlowerists: 0, activeFlowerists: 0, totalCouriers: 0, onlineCouriers: 0, pendingVerifications: 0,
        todayRevenue: 0, monthlyRevenue: 0, totalRevenue: 0, platformCommission: 0, pendingPayouts: 0,
        averageDeliveryTime: 0, averageRating: 0, successRate: 0, cancellationRate: 0,
      };
    }

    try {
      console.log('🔍 getDashboardMetrics başlatıldı...');
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const ordersRef = collection(db, 'orders');
      const allOrders = await getDocs(ordersRef);
      const orders = allOrders.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[];
      console.log(`📦 Toplam sipariş: ${orders.length}`);
      
      const activeOrders = orders.filter(o => 
        ['pending', 'assigned', 'picked_up', 'in_transit'].includes(o.status)
      ).length;
      
      const todayOrders = orders.filter(o => {
        const createdAt = o.createdAt instanceof Timestamp ? o.createdAt.toDate() : new Date(o.createdAt);
        return createdAt >= today;
      });
      
      const completedToday = todayOrders.filter(o => o.status === 'delivered').length;
      const cancelledToday = todayOrders.filter(o => o.status === 'cancelled').length;

      const usersRef = collection(db, 'users');
      const allUsers = await getDocs(usersRef);
      const users = allUsers.docs.map(doc => ({ id: doc.id, ...doc.data() })) as User[];
      console.log(`👥 Toplam kullanıcı: ${users.length}`);
      
      const flowerists = users.filter(u => u.role === 'flowerist');
      const couriers = users.filter(u => u.role === 'courier') as Courier[];
      console.log(`🌸 Çiçekçi: ${flowerists.length}, 🏍️ Kurye: ${couriers.length}`);
      
      const activeFlowerists = flowerists.filter(u => u.isActive).length;
      const onlineCouriers = couriers.filter(c => c.isOnline).length;
      const pendingVerifications = users.filter(u => 
        (u as any).verificationStatus === 'pending' || !(u as any).isVerified
      ).length;

      const completedOrders = orders.filter(o => o.status === 'delivered');
      const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0);
      const platformCommission = totalRevenue * 0.40;
      
      const todayRevenue = todayOrders
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + (o.deliveryFee || 0), 0);

      const deliveredOrders = orders.filter(o => o.status === 'delivered' && o.estimatedTime);
      const averageDeliveryTime = deliveredOrders.length > 0
        ? deliveredOrders.reduce((sum, o) => sum + (o.estimatedTime || 0), 0) / deliveredOrders.length
        : 0;

      const successRate = orders.length > 0
        ? (completedOrders.length / orders.length) * 100
        : 0;

      const cancellationRate = orders.length > 0
        ? (orders.filter(o => o.status === 'cancelled').length / orders.length) * 100
        : 0;

      const metrics = {
        totalOrders: orders.length,
        activeOrders,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        completedToday,
        cancelledToday,
        totalFlowerists: flowerists.length,
        activeFlowerists,
        totalCouriers: couriers.length,
        onlineCouriers,
        pendingVerifications,
        todayRevenue,
        monthlyRevenue: totalRevenue,
        totalRevenue,
        platformCommission,
        pendingPayouts: 0,
        averageDeliveryTime,
        averageRating: 4.5,
        successRate,
        cancellationRate,
      };

      console.log('✅ Metrics hesaplandı:', metrics);
      return metrics;
    } catch (error) {
      console.error('❌ Dashboard metrics error:', error);
      throw error;
    }
  },

  async getLiveActivity(limitCount: number = 50): Promise<Activity[]> {
    if (!isFirebaseConfigured) return [];

    try {
      // Get all audit logs and sort in memory
      const logsRef = collection(db, 'audit_logs');
      const snapshot = await getDocs(logsRef);
      
      const logs = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as any))
        .sort((a, b) => {
          const aTime = a.timestamp instanceof Timestamp ? a.timestamp.toMillis() : new Date(a.timestamp).getTime();
          const bTime = b.timestamp instanceof Timestamp ? b.timestamp.toMillis() : new Date(b.timestamp).getTime();
          return bTime - aTime;
        })
        .slice(0, limitCount);

      return logs.map((log: any) => ({
        id: log.id,
        timestamp: convertTimestamp(log.timestamp) || new Date(),
        type: log.resource as any,
        action: log.action,
        description: `${log.action} on ${log.resource}`,
        userId: log.userId,
        userName: log.userName,
        metadata: log,
      }));
    } catch (error) {
      console.error('Live activity error:', error);
      return [];
    }
  },

  // ==================== KULLANICI YÖNETİMİ ====================

  async listUsers(role: 'flowerist' | 'courier' | 'admin', filter?: any): Promise<User[]> {
    if (!isFirebaseConfigured) return [];

    try {
      // Get all users and filter in memory (no index needed)
      const usersRef = collection(db, 'users');
      const snapshot = await getDocs(usersRef);
      
      const users = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as any))
        .filter((user: any) => user.role === role)
        .sort((a: any, b: any) => {
          const aTime = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : new Date(a.createdAt).getTime();
          const bTime = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : new Date(b.createdAt).getTime();
          return bTime - aTime;
        });

      return users.map((user: any) => ({
        ...user,
        createdAt: convertTimestamp(user.createdAt) || new Date(),
      })) as User[];
    } catch (error) {
      console.error('List users error:', error);
      return [];
    }
  },

  async getUserDetails(userId: string): Promise<User | Flowerist | Courier | Admin | null> {
    if (!isFirebaseConfigured) return null;

    try {
      const userData = await getDocument('users', userId);
      if (!userData) return null;

      return {
        ...userData,
        createdAt: convertTimestamp((userData as any).createdAt) || new Date(),
      } as User | Flowerist | Courier | Admin;
    } catch (error) {
      console.error('Get user details error:', error);
      return null;
    }
  },

  async updateUser(userId: string, data: Partial<User>): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      await updateDocument('users', userId, {
        ...data,
        updatedAt: new Date(),
      });

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'update',
        resource: 'users',
        resourceId: userId,
      });
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  },

  async deleteUser(userId: string): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      await deleteDocument('users', userId);
      
      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'delete',
        resource: 'users',
        resourceId: userId,
      });
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  },

  async verifyUser(userId: string, approved: boolean, notes?: string): Promise<void> {
    if (!isFirebaseConfigured) {
      console.error('❌ Firebase yapılandırılmamış');
      throw new Error('Firebase yapılandırılmamış');
    }

    try {
      console.log('🔍 verifyUser başlatılıyor:', { userId, approved, notes });
      
      await updateDocument('users', userId, {
        isVerified: approved,
        verificationStatus: approved ? 'approved' : 'rejected',
        verificationNotes: notes,
        verifiedAt: new Date(),
        updatedAt: new Date(),
      });
      console.log('✅ Firebase users koleksiyonu güncellendi');

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: approved ? 'approve' : 'reject',
        resource: 'users',
        resourceId: userId,
      });
      console.log('✅ Audit log oluşturuldu');
      
      console.log(`✅ Kullanıcı ${approved ? 'onaylandı' : 'reddedildi'}: ${userId}`);
    } catch (error) {
      console.error('❌ verifyUser hatası:', error);
      throw error;
    }
  },

  async banUser(userId: string, reason: string, duration?: number): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      const banUntil = duration ? new Date(Date.now() + duration * 24 * 60 * 60 * 1000) : null;

      await updateDocument('users', userId, {
        isActive: false,
        isBanned: true,
        banReason: reason,
        banUntil,
        bannedAt: new Date(),
        updatedAt: new Date(),
      });

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'ban',
        resource: 'users',
        resourceId: userId,
      });
    } catch (error) {
      console.error('Ban user error:', error);
      throw error;
    }
  },

  async unbanUser(userId: string): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      await updateDocument('users', userId, {
        isActive: true,
        isBanned: false,
        banReason: null,
        banUntil: null,
        updatedAt: new Date(),
      });

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'unban',
        resource: 'users',
        resourceId: userId,
      });
    } catch (error) {
      console.error('Unban user error:', error);
      throw error;
    }
  },

  // ==================== SİPARİŞ YÖNETİMİ ====================

  async listOrders(filter?: any): Promise<Order[]> {
    if (!isFirebaseConfigured) return [];

    try {
      // Get all orders and filter in memory (no index needed)
      const ordersRef = collection(db, 'orders');
      const snapshot = await getDocs(ordersRef);
      
      let orders = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as any))
        .sort((a: any, b: any) => {
          const aTime = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : new Date(a.createdAt).getTime();
          const bTime = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : new Date(b.createdAt).getTime();
          return bTime - aTime;
        });

      // Apply status filter if provided
      if (filter?.status) {
        orders = orders.filter((o: any) => o.status === filter.status);
      }

      return orders.map((order: any) => ({
        ...order,
        createdAt: convertTimestamp(order.createdAt) || new Date(),
        updatedAt: convertTimestamp(order.updatedAt) || new Date(),
        deliveryDate: convertTimestamp(order.deliveryDate) || new Date(),
      })) as Order[];
    } catch (error) {
      console.error('List orders error:', error);
      return [];
    }
  },

  async updateOrderStatus(orderId: string, status: OrderStatus, reason?: string): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      const updateData: any = {
        status,
        updatedAt: new Date(),
      };

      if (reason) {
        updateData.adminNote = reason;
      }

      await updateDocument('orders', orderId, updateData);

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'update_status',
        resource: 'orders',
        resourceId: orderId,
      });
    } catch (error) {
      console.error('Update order status error:', error);
      throw error;
    }
  },

  async updateOrder(orderId: string, data: Partial<Order>): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      await updateDocument('orders', orderId, {
        ...data,
        updatedAt: new Date(),
      });

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'update',
        resource: 'orders',
        resourceId: orderId,
      });
    } catch (error) {
      console.error('Update order error:', error);
      throw error;
    }
  },

  async deleteOrder(orderId: string): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      await deleteDocument('orders', orderId);
      
      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'delete',
        resource: 'orders',
        resourceId: orderId,
      });
    } catch (error) {
      console.error('Delete order error:', error);
      throw error;
    }
  },

  async cancelOrder(orderId: string, reason: string): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      await updateDocument('orders', orderId, {
        status: 'cancelled',
        cancellationReason: reason,
        cancelledBy: 'admin',
        cancelledAt: new Date(),
        updatedAt: new Date(),
      });

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'cancel',
        resource: 'orders',
        resourceId: orderId,
      });
    } catch (error) {
      console.error('Cancel order error:', error);
      throw error;
    }
  },

  // ==================== FİNANSAL YÖNETİM ====================

  async getFinancialDashboard(): Promise<FinancialDashboard> {
    if (!isFirebaseConfigured) {
      return {
        today: { totalOrders: 0, totalRevenue: 0, platformCommission: 0, iyzicoFees: 0, netRevenue: 0, courierPayouts: 0 },
        monthly: { totalOrders: 0, totalRevenue: 0, platformCommission: 0, iyzicoFees: 0, netRevenue: 0, courierPayouts: 0, floweristPayments: 0 },
        pending: { pendingPayments: 0, pendingPayouts: 0, pendingRefunds: 0 },
        wallets: { totalFloweristBalance: 0, totalCourierBalance: 0, platformBalance: 0 },
      };
    }

    return {} as FinancialDashboard;
  },

  async adjustBalance(userId: string, amount: number, reason: string): Promise<void> {
    if (!isFirebaseConfigured) {
      console.error('❌ Firebase yapılandırılmamış');
      throw new Error('Firebase yapılandırılmamış');
    }

    try {
      console.log('💰 adjustBalance başlatılıyor:', { userId, amount, reason });
      
      // Kullanıcıyı al
      const user = await getDocument('users', userId);
      if (!user) {
        console.error('❌ Kullanıcı bulunamadı:', userId);
        throw new Error('Kullanıcı bulunamadı');
      }

      const currentBalance = (user as any).balance || 0;
      const newBalance = currentBalance + amount;
      
      console.log('💰 Bakiye hesaplaması:', { currentBalance, amount, newBalance });

      // Kullanıcının bakiyesini güncelle
      await updateDocument('users', userId, {
        balance: newBalance,
        updatedAt: new Date(),
      });
      console.log('✅ Firebase users koleksiyonu güncellendi');

      // Wallet transaction oluştur
      const transactionId = await createDocument('wallet_transactions', {
        userId,
        type: amount > 0 ? 'credit' : 'debit',
        amount: Math.abs(amount),
        balance: newBalance,
        description: reason,
        reference: 'admin_adjustment',
        status: 'completed',
        createdAt: new Date(),
      });
      console.log('✅ Wallet transaction oluşturuldu:', transactionId);

      // Audit log
      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'adjust_balance',
        resource: 'users',
        resourceId: userId,
        changes: { 
          before: { balance: currentBalance },
          after: { balance: newBalance, reason }
        },
      });
      console.log('✅ Audit log oluşturuldu');

      console.log(`✅ Bakiye başarıyla güncellendi: ${userId} - ${currentBalance} → ${newBalance}`);
    } catch (error) {
      console.error('❌ adjustBalance hatası:', error);
      throw error;
    }
  },

  // ==================== BİLDİRİM ====================

  async sendNotification(data: {
    userId: string;
    title: string;
    message: string;
    type?: string;
    priority?: string;
    imageUrl?: string;
  }): Promise<void> {
    if (!isFirebaseConfigured) {
      console.error('❌ Firebase yapılandırılmamış');
      throw new Error('Firebase yapılandırılmamış');
    }

    try {
      console.log('📤 Bildirim oluşturuluyor:', data);
      
      const notificationData: any = {
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type || 'info',
        priority: data.priority || 'normal',
        isRead: false,
        createdAt: new Date(),
      };

      if (data.imageUrl) {
        notificationData.imageUrl = data.imageUrl;
      }
      
      const notifId = await createDocument('notifications', notificationData);
      console.log('✅ Bildirim Firebase\'e kaydedildi:', notifId);

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'send_notification',
        resource: 'notifications',
        resourceId: data.userId,
      });
      
      console.log('✅ Audit log oluşturuldu');
    } catch (error) {
      console.error('❌ Bildirim gönderme hatası:', error);
      throw error;
    }
  },

  async sendBulkNotification(data: {
    recipientType: 'all' | 'role';
    role?: 'flowerist' | 'courier';
    title: string;
    message: string;
    type?: string;
    priority?: string;
    imageUrl?: string;
  }): Promise<{ sent: number; failed: number }> {
    if (!isFirebaseConfigured) return { sent: 0, failed: 0 };

    try {
      let users: User[] = [];

      if (data.recipientType === 'all') {
        // Tüm kullanıcıları al
        const flowerists = await this.listUsers('flowerist');
        const couriers = await this.listUsers('courier');
        users = [...flowerists, ...couriers];
      } else if (data.recipientType === 'role' && data.role) {
        // Belirli role sahip kullanıcıları al
        users = await this.listUsers(data.role);
      }

      let sent = 0;
      let failed = 0;

      // Her kullanıcıya bildirim gönder
      for (const user of users) {
        try {
          const notificationData: any = {
            userId: user.id,
            title: data.title,
            message: data.message,
            type: data.type || 'info',
            priority: data.priority || 'normal',
            isRead: false,
            createdAt: new Date(),
          };

          if (data.imageUrl) {
            notificationData.imageUrl = data.imageUrl;
          }

          await createDocument('notifications', notificationData);
          sent++;
        } catch (error) {
          console.error(`Failed to send notification to ${user.id}:`, error);
          failed++;
        }
      }

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'send_bulk_notification',
        resource: 'notifications',
        resourceId: `${data.recipientType}_${data.role || 'all'}`,
        changes: { 
          before: {},
          after: { sent, failed, total: users.length }
        },
      });

      return { sent, failed };
    } catch (error) {
      console.error('Send bulk notification error:', error);
      throw error;
    }
  },

  // ==================== AYARLAR ====================

  async getSettings(): Promise<SystemSettings | null> {
    if (!isFirebaseConfigured) return null;

    try {
      const settings = await getDocument('system_settings', 'main');
      if (!settings) return null;
      return settings as any as SystemSettings;
    } catch (error) {
      console.error('Get settings error:', error);
      return null;
    }
  },

  async updateSettings(settings: Partial<SystemSettings>): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      await updateDocument('system_settings', 'main', {
        ...settings,
        updatedAt: new Date(),
      });

      await this.createAuditLog({
        userId: 'admin',
        userRole: 'admin',
        action: 'update_settings',
        resource: 'system_settings',
        resourceId: 'main',
      });
    } catch (error) {
      console.error('Update settings error:', error);
      throw error;
    }
  },

  // ==================== DENETİM ====================

  async createAuditLog(data: Partial<AuditLog>): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      await createDocument('audit_logs', {
        ...data,
        timestamp: new Date(),
        ipAddress: 'unknown',
        userAgent: navigator.userAgent,
        success: true,
      });
    } catch (error) {
      console.error('Create audit log error:', error);
    }
  },

  async getAuditLogs(filter?: any): Promise<AuditLog[]> {
    if (!isFirebaseConfigured) return [];

    try {
      const logs = await queryDocuments(
        'audit_logs',
        [],
        'timestamp',
        'desc',
        1000
      );

      return logs.map(log => ({
        ...log,
        timestamp: convertTimestamp(log.timestamp) || new Date(),
      })) as AuditLog[];
    } catch (error) {
      console.error('Get audit logs error:', error);
      return [];
    }
  },

  // ==================== KURYE KONUMLARI ====================

  async getCourierLocations(): Promise<Array<{
    courierId: string;
    name: string;
    lat: number;
    lng: number;
    isOnline: boolean;
    currentOrderId?: string;
  }>> {
    if (!isFirebaseConfigured) return [];

    try {
      // Tüm aktif siparişleri al
      const allOrders = await this.listOrders();
      const activeOrders = allOrders.filter(o => 
        ['assigned', 'picked_up', 'in_transit'].includes(o.status)
      );
      const activeOrderCourierIds = new Set(activeOrders.map(o => o.courierId).filter(Boolean));

      const couriers = await this.listUsers('courier');
      
      return couriers
        .filter(c => {
          const courier = c as Courier;
          // Sadece aktif teslimat yapan ve konum bilgisi olan kuryeler
          return activeOrderCourierIds.has(c.id) && 
                 courier.isOnline && 
                 courier.currentLat && 
                 courier.currentLng;
        })
        .map(c => {
          const courier = c as Courier;
          const currentOrder = activeOrders.find(o => o.courierId === c.id);
          return {
            courierId: c.id,
            name: c.name,
            lat: courier.currentLat!,
            lng: courier.currentLng!,
            isOnline: courier.isOnline,
            currentOrderId: currentOrder?.id,
          };
        });
    } catch (error) {
      console.error('Get courier locations error:', error);
      return [];
    }
  },
};

export default adminService;
