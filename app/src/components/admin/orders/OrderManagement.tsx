import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { adminService } from '@/services/adminService';
import type { Order, OrderStatus, Courier } from '@/types';
import { 
  Package, 
  Search,
  MapPin,
  User,
  Clock,
  DollarSign,
  XCircle,
  CheckCircle,
  Truck,
  Eye,
  X,
  Calendar,
  Phone,
  Mail,
  UserPlus,
  Edit,
  Save
} from 'lucide-react';
import { showToast } from '@/components/common/ToastProvider';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  pending_payment: 'bg-orange-100 text-orange-800',
  assigned: 'bg-blue-100 text-blue-800',
  picked_up: 'bg-purple-100 text-purple-800',
  in_transit: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Bekliyor',
  pending_payment: 'Ödeme Bekliyor',
  assigned: 'Atandı',
  picked_up: 'Alındı',
  in_transit: 'Yolda',
  delivered: 'Teslim Edildi',
  cancelled: 'İptal',
};

interface OrderDetailModalProps {
  order: Order;
  onClose: () => void;
  onUpdate: () => void;
}

function OrderDetailModal({ order: initialOrder, onClose, onUpdate }: OrderDetailModalProps) {
  const [order, setOrder] = useState(initialOrder);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [selectedCourier, setSelectedCourier] = useState<string>(order.courierId || '');
  const [courierSearch, setCourierSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({
    customerName: order.customerName || '',
    customerPhone: order.customerPhone || '',
    deliveryAddress: order.deliveryAddress || '',
    deliveryFee: order.deliveryFee || 0,
    notes: order.notes || '',
  });

  useEffect(() => {
    loadCouriers();
  }, []);

  const loadCouriers = async () => {
    try {
      const data = await adminService.listUsers('courier');
      setCouriers(data.filter(c => (c as Courier).isVerified && c.isActive) as Courier[]);
    } catch (error) {
      console.error('Load couriers error:', error);
    }
  };

  const refreshOrder = async () => {
    try {
      const orders = await adminService.listOrders();
      const updatedOrder = orders.find(o => o.id === order.id);
      if (updatedOrder) {
        setOrder(updatedOrder);
      }
    } catch (error) {
      console.error('Refresh order error:', error);
    }
  };

  const handleAssignCourier = async () => {
    if (!selectedCourier) {
      showToast.error('Lütfen bir kurye seçin');
      return;
    }

    try {
      setLoading(true);
      const selectedCourierData = couriers.find(c => c.id === selectedCourier);
      
      await adminService.updateOrder(order.id, {
        courierId: selectedCourier,
        courierName: selectedCourierData?.name || '',
        status: 'assigned' as OrderStatus,
      });
      
      // Kuryeye bildirim gönder
      if (selectedCourierData) {
        await adminService.sendNotification({
          userId: selectedCourier,
          title: '🚚 Yeni Sipariş Atandı',
          message: `${order.orderNumber} numaralı sipariş size atandı. Teslimat ücreti: ₺${order.deliveryFee}`,
          type: 'info',
          priority: 'high',
        });
      }
      
      showToast.success('✅ Kurye atandı ve bildirim gönderildi');
      await refreshOrder();
      onUpdate();
    } catch (error) {
      console.error('Assign courier error:', error);
      showToast.error('Atama başarısız');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (status: OrderStatus) => {
    try {
      setLoading(true);
      await adminService.updateOrderStatus(order.id, status);
      showToast.success('✅ Durum güncellendi');
      await refreshOrder();
      onUpdate();
    } catch (error) {
      console.error('Status update error:', error);
      showToast.error('Güncelleme başarısız');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    try {
      setLoading(true);
      await adminService.updateOrder(order.id, editData);
      showToast.success('✅ Sipariş güncellendi');
      setEditMode(false);
      await refreshOrder();
      onUpdate();
    } catch (error) {
      console.error('Save edit error:', error);
      showToast.error('Güncelleme başarısız');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishNow = async () => {
    if (!confirm('Bu siparişi hemen yayınlamak istediğinizden emin misiniz? Kuryeler hemen görebilecek.')) return;
    
    try {
      setLoading(true);
      await adminService.updateOrder(order.id, { publishAt: undefined });
      showToast.success('✅ Sipariş hemen yayınlandı! Kuryeler artık görebilir.');
      await refreshOrder();
      onUpdate();
    } catch (error) {
      console.error('Publish now error:', error);
      showToast.error('Yayınlama başarısız');
    } finally {
      setLoading(false);
    }
  };

  const filteredCouriers = couriers.filter(c => 
    c.name.toLowerCase().includes(courierSearch.toLowerCase()) ||
    c.email.toLowerCase().includes(courierSearch.toLowerCase()) ||
    c.phone.includes(courierSearch)
  );

  const getStatusTimeline = () => {
    const statuses: { status: OrderStatus; label: string; completed: boolean }[] = [
      { status: 'pending', label: 'Oluşturuldu', completed: true },
      { status: 'assigned', label: 'Atandı', completed: ['assigned', 'picked_up', 'in_transit', 'delivered'].includes(order.status) },
      { status: 'picked_up', label: 'Alındı', completed: ['picked_up', 'in_transit', 'delivered'].includes(order.status) },
      { status: 'in_transit', label: 'Yolda', completed: ['in_transit', 'delivered'].includes(order.status) },
      { status: 'delivered', label: 'Teslim Edildi', completed: order.status === 'delivered' },
    ];
    return statuses;
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-4xl w-full my-8 border border-slate-700">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-600 p-6 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Package className="w-6 h-6 text-blue-400" />
              Sipariş Detayı #{order.orderNumber || order.id.slice(0, 8)}
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              {new Date(order.createdAt).toLocaleString('tr-TR')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditMode(!editMode)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              {editMode ? 'İptal' : 'Düzenle'}
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
              <X className="w-6 h-6 text-slate-400" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Scheduled Publish Warning */}
          {order.publishAt && new Date(order.publishAt) > new Date() && (
            <div className="bg-amber-900/30 border-2 border-amber-600 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Clock className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-amber-300 font-bold text-lg mb-1">⏰ Zamanlanmış Yayın</h3>
                  <p className="text-amber-200 text-sm mb-3">
                    Bu sipariş <span className="font-bold">{new Date(order.publishAt).toLocaleString('tr-TR')}</span> tarihinde yayınlanacak.
                    Kuryeler henüz göremez!
                  </p>
                  <button
                    onClick={handlePublishNow}
                    disabled={loading}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    {loading ? 'Yayınlanıyor...' : 'Hemen Yayınla'}
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Status Timeline */}
          <div className="bg-slate-700/50 rounded-xl p-4">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              Sipariş Durumu
            </h3>
            <div className="flex items-center justify-between relative">
              {getStatusTimeline().map((item, index) => (
                <div key={item.status} className="flex flex-col items-center flex-1 relative">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${
                    item.completed ? 'bg-green-600' : 'bg-slate-600'
                  }`}>
                    {item.completed ? (
                      <CheckCircle className="w-5 h-5 text-white" />
                    ) : (
                      <Clock className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <span className={`text-xs mt-2 text-center ${
                    item.completed ? 'text-green-400 font-medium' : 'text-slate-400'
                  }`}>
                    {item.label}
                  </span>
                  {index < getStatusTimeline().length - 1 && (
                    <div className={`absolute top-5 left-1/2 w-full h-0.5 ${
                      item.completed && getStatusTimeline()[index + 1].completed ? 'bg-green-600' : 'bg-slate-600'
                    }`} style={{ transform: 'translateY(-50%)' }} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Order Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer Info */}
            <div className="bg-slate-700/50 rounded-xl p-4">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-400" />
                Müşteri Bilgileri
              </h3>
              {editMode ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Müşteri Adı</label>
                    <input
                      type="text"
                      value={editData.customerName}
                      onChange={(e) => setEditData({ ...editData, customerName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Telefon</label>
                    <input
                      type="tel"
                      value={editData.customerPhone}
                      onChange={(e) => setEditData({ ...editData, customerPhone: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Teslimat Adresi</label>
                    <textarea
                      value={editData.deliveryAddress}
                      onChange={(e) => setEditData({ ...editData, deliveryAddress: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <User className="w-4 h-4 text-slate-500" />
                    <span>{order.customerName || 'Belirtilmemiş'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span>{order.customerPhone || 'Belirtilmemiş'}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-300">
                    <MapPin className="w-4 h-4 text-slate-500 mt-0.5" />
                    <span className="flex-1">{order.deliveryAddress || 'Belirtilmemiş'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Financial Info */}
            <div className="bg-slate-700/50 rounded-xl p-4">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-400" />
                Finansal Bilgiler
              </h3>
              {editMode ? (
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Teslimat Ücreti (₺)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editData.deliveryFee}
                    onChange={(e) => setEditData({ ...editData, deliveryFee: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white text-sm"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Teslimat Ücreti:</span>
                    <span className="text-white font-medium">₺{(order.deliveryFee || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Platform Komisyonu (40%):</span>
                    <span className="text-white font-medium">₺{((order.deliveryFee || 0) * 0.40).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Kurye Kazancı (60%):</span>
                    <span className="text-green-400 font-medium">₺{((order.deliveryFee || 0) * 0.60).toFixed(2)}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-600 flex justify-between">
                    <span className="text-slate-300 font-medium">Ödeme Durumu:</span>
                    <span className={`font-medium ${
                      (order.paymentStatus as string) === 'completed' ? 'text-green-400' : 'text-yellow-400'
                    }`}>
                      {(order.paymentStatus as string) === 'completed' ? 'Ödendi' : 'Bekliyor'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Courier Assignment */}
          {!order.courierId && order.status === 'pending' && (
            <div className="bg-blue-900/20 border-2 border-blue-700 rounded-xl p-4">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-400" />
                Kurye Ata
              </h3>
              
              {/* Kurye Arama */}
              <div className="mb-3">
                <input
                  type="text"
                  placeholder="Kurye ara (isim, email, telefon)..."
                  value={courierSearch}
                  onChange={(e) => setCourierSearch(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Kurye Listesi */}
              <div className="space-y-2 max-h-60 overflow-y-auto mb-3">
                {filteredCouriers.length === 0 ? (
                  <p className="text-slate-400 text-sm text-center py-4">
                    {courierSearch ? 'Kurye bulunamadı' : 'Aktif kurye yok'}
                  </p>
                ) : (
                  filteredCouriers.map((courier) => (
                    <div
                      key={courier.id}
                      onClick={() => setSelectedCourier(courier.id)}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        selectedCourier === courier.id
                          ? 'bg-blue-600 border-2 border-blue-400'
                          : 'bg-slate-700 border-2 border-slate-600 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="text-white font-semibold">{courier.name}</p>
                            <p className="text-xs text-slate-300">{courier.email}</p>
                            <p className="text-xs text-slate-400">{courier.phone}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1 mb-1">
                            {courier.isOnline ? (
                              <>
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-xs text-green-400 font-medium">Çevrimiçi</span>
                              </>
                            ) : (
                              <>
                                <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                                <span className="text-xs text-gray-400">Çevrimdışı</span>
                              </>
                            )}
                          </div>
                          <p className="text-xs text-slate-400">
                            {courier.vehicleType === 'motorcycle' ? '🏍️ Motor' : 
                             courier.vehicleType === 'bicycle' ? '🚲 Bisiklet' : '🚗 Araba'}
                          </p>
                          <p className="text-xs text-slate-400">
                            ⭐ {courier.rating?.toFixed(1) || '0.0'} ({courier.totalDeliveries || 0} teslimat)
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <button
                onClick={handleAssignCourier}
                disabled={loading || !selectedCourier}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-bold transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Atanıyor...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    Kuryeyi Ata
                  </>
                )}
              </button>
            </div>
          )}

          {/* Courier Info */}
          {order.courierId && (
            <div className="bg-purple-900/20 border-2 border-purple-700 rounded-xl p-4">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Truck className="w-5 h-5 text-purple-400" />
                Atanan Kurye
              </h3>
              <div className="flex items-center gap-3 bg-slate-700 p-3 rounded-lg">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-white font-bold text-lg">
                    {order.courierName || couriers.find(c => c.id === order.courierId)?.name || 'Kurye'}
                  </p>
                  <p className="text-sm text-slate-400 font-mono">ID: {order.courierId.slice(0, 12)}...</p>
                  {(() => {
                    const courier = couriers.find(c => c.id === order.courierId);
                    return courier ? (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-400">{courier.phone}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-xs text-slate-400">
                          {courier.vehicleType === 'motorcycle' ? '🏍️ Motor' : 
                           courier.vehicleType === 'bicycle' ? '🚲 Bisiklet' : '🚗 Araba'}
                        </span>
                      </div>
                    ) : null;
                  })()}
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-400 font-medium">Atandı</span>
                  </div>
                  {(() => {
                    const courier = couriers.find(c => c.id === order.courierId);
                    return courier ? (
                      <div className="mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          courier.isOnline 
                            ? 'bg-green-900 text-green-200' 
                            : 'bg-gray-900 text-gray-400'
                        }`}>
                          {courier.isOnline ? '🟢 Çevrimiçi' : '⚫ Çevrimdışı'}
                        </span>
                      </div>
                    ) : null;
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="bg-slate-700/50 rounded-xl p-4">
            <h3 className="text-white font-semibold mb-3">Hızlı İşlemler</h3>
            {editMode ? (
              <button
                onClick={handleSaveEdit}
                disabled={loading}
                className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
              </button>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {order.status === 'pending' && (
                  <button
                    onClick={() => handleStatusUpdate('assigned')}
                    disabled={loading || !order.courierId}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium transition-colors"
                  >
                    Ata
                  </button>
                )}
                {order.status === 'assigned' && (
                  <button
                    onClick={() => handleStatusUpdate('picked_up')}
                    disabled={loading}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium transition-colors"
                  >
                    Alındı
                  </button>
                )}
                {order.status === 'picked_up' && (
                  <button
                    onClick={() => handleStatusUpdate('in_transit')}
                    disabled={loading}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
                  >
                    Yolda
                  </button>
                )}
                {order.status === 'in_transit' && (
                  <button
                    onClick={() => handleStatusUpdate('delivered')}
                    disabled={loading}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium transition-colors"
                  >
                    Teslim Et
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="bg-slate-700/50 rounded-xl p-4">
            <h3 className="text-white font-semibold mb-2">Notlar</h3>
            {editMode ? (
              <textarea
                value={editData.notes}
                onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                rows={3}
                placeholder="Sipariş notları..."
                className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white text-sm"
              />
            ) : (
              <p className="text-sm text-slate-300">{order.notes || 'Not yok'}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await adminService.listOrders();
      setOrders(data);
    } catch (error) {
      console.error('Load orders error:', error);
      showToast.error('Siparişler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Bu siparişi iptal etmek istediğinizden emin misiniz?')) return;
    
    try {
      await adminService.cancelOrder(orderId, 'Admin tarafından iptal edildi');
      showToast.success('Sipariş iptal edildi');
      loadOrders();
    } catch (error) {
      showToast.error('İşlem başarısız');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Bu siparişi kalıcı olarak silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) return;
    
    try {
      await adminService.deleteOrder(orderId);
      showToast.success('Sipariş silindi');
      loadOrders();
    } catch (error) {
      showToast.error('Silme başarısız');
    }
  };

  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await adminService.updateOrderStatus(orderId, status, 'Admin tarafından güncellendi');
      showToast.success('Sipariş durumu güncellendi');
      loadOrders();
    } catch (error) {
      showToast.error('İşlem başarısız');
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerPhone?.includes(searchTerm);
    
    const matchesFilter = filterStatus === 'all' || order.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  const activeOrders = orders.filter(o => ['pending', 'assigned', 'picked_up', 'in_transit'].includes(o.status));
  const completedToday = orders.filter(o => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const orderDate = o.createdAt instanceof Date ? o.createdAt : new Date(o.createdAt);
    return o.status === 'delivered' && orderDate >= today;
  });

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-900 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl border border-slate-600 p-4 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Sipariş Yönetimi
            </h1>
            <p className="text-slate-300 mt-1 text-sm sm:text-base">Tüm siparişleri görüntüle ve yönet</p>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="text-right">
              <div className="text-xs sm:text-sm text-slate-400">Aktif</div>
              <div className="text-xl sm:text-2xl font-bold text-blue-400">{activeOrders.length}</div>
            </div>
            <div className="text-right">
              <div className="text-xs sm:text-sm text-slate-400">Bugün</div>
              <div className="text-xl sm:text-2xl font-bold text-green-400">{completedToday.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Sipariş no, müşteri adı veya telefon..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-400"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {['all', 'pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status as any)}
                className={`px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-all text-xs sm:text-sm ${
                  filterStatus === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {status === 'all' ? 'Tümü' : STATUS_LABELS[status] || status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Order List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="py-12 text-center">
            <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Sipariş bulunamadı</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
          {filteredOrders.map((order) => (
            <Card key={order.id} className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-all">
              <CardContent className="p-3 sm:p-4">
                <div className="space-y-3">
                  {/* Order Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Package className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-white truncate">
                          #{order.orderNumber || order.id.slice(0, 8)}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {new Date(order.createdAt).toLocaleDateString('tr-TR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 items-end flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'}`}>
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                      <span className="text-sm font-bold text-white">
                        ₺{(order.deliveryFee || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="space-y-1.5">
                    {/* Scheduled Publish Warning */}
                    {order.publishAt && new Date(order.publishAt) > new Date() && (
                      <div className="mb-2 p-2 rounded-lg bg-amber-900/30 border border-amber-600/50">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                          <p className="text-amber-200 text-[10px] font-medium">
                            ⏰ Zamanlanmış: {new Date(order.publishAt).toLocaleString('tr-TR', { 
                              day: '2-digit', 
                              month: '2-digit', 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <User className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                      <span className="truncate">{order.customerName || 'Müşteri'}</span>
                      <span className="text-slate-500">•</span>
                      <span>{order.customerPhone || '-'}</span>
                    </div>
                    <div className="flex items-start gap-2 text-xs text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{order.deliveryAddress || '-'}</span>
                    </div>
                  </div>

                  {/* Courier Info */}
                  {order.courierId && (
                    <div className="flex items-center gap-2 text-xs pt-2 border-t border-slate-700">
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        <Truck className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
                        <span className="text-white font-medium truncate">
                          {order.courierName || 'Kurye Atandı'}
                        </span>
                      </div>
                      <span className="text-slate-500 text-xs font-mono flex-shrink-0">
                        {order.courierId.slice(0, 6)}
                      </span>
                    </div>
                  )}
                  {order.floweristId && !order.courierId && (
                    <div className="flex items-center gap-2 text-xs text-slate-400 pt-2 border-t border-slate-700">
                      <span className="truncate">🏪 {order.floweristId.slice(0, 8)}...</span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium">
                      <Eye className="w-3.5 h-3.5" />Detay
                    </button>
                    {!['delivered', 'cancelled'].includes(order.status) && (
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-xs font-medium">
                        <XCircle className="w-3.5 h-3.5" />İptal
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-red-700 text-white rounded-lg hover:bg-red-800 transition-colors text-xs font-medium">
                      <XCircle className="w-3.5 h-3.5" />Sil
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdate={loadOrders}
        />
      )}
    </div>
  );
}
