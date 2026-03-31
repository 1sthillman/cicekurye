import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, 
  Plus, 
  Search, 
  Eye, 
  Edit, 
  Trash2,
  Calendar,
  Clock,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { showToast } from '@/components/common/ToastProvider';
import { useAuth } from '@/store';
import { orderService } from '@/services/orderService';
import type { Order } from '@/types';
import { cn } from '@/lib/utils';
import { NewOrderModal } from '@/components/orders/NewOrderModal';

export function FloweristInventory() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'scheduled' | 'published'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  // Load orders (unpublished and scheduled)
  useEffect(() => {
    loadOrders();
    
    // Subscribe to real-time updates
    if (user) {
      const unsubscribe = orderService.subscribeToOrders(user.id, 'flowerist', (updatedOrders) => {
        setOrders(updatedOrders);
      });
      return unsubscribe;
    }
  }, [user]);

  const loadOrders = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const data = await orderService.getFloweristOrders(user.id);
      setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
      showToast.error('Siparişler yüklenemedi');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-publish scheduled orders
  useEffect(() => {
    const checkScheduledOrders = async () => {
      const now = new Date();
      let hasChanges = false;
      
      for (const order of orders) {
        if (order.publishAt && order.status === 'pending' && !order.courierId) {
          // Convert Firebase Timestamp to Date
          let publishDate: Date;
          if (order.publishAt && typeof order.publishAt === 'object' && 'seconds' in order.publishAt) {
            publishDate = new Date((order.publishAt as any).seconds * 1000);
          } else if (order.publishAt instanceof Date) {
            publishDate = order.publishAt;
          } else {
            publishDate = new Date(order.publishAt);
          }
          
          // Check if publish time has passed
          if (publishDate <= now) {
            // Auto-publish by removing publishAt
            try {
              const { updateDocument } = await import('@/lib/firebase');
              await updateDocument('orders', order.id, {
                publishAt: null,
                updatedAt: new Date(),
              });
              hasChanges = true;
            } catch (error) {
              console.error('Error auto-publishing order:', error);
            }
          }
        }
      }
      
      if (hasChanges) {
        await loadOrders();
      }
    };

    // Check immediately
    checkScheduledOrders();
    
    // Check every minute
    const interval = setInterval(checkScheduledOrders, 60000);

    return () => clearInterval(interval);
  }, [orders]);

  // Filter orders: only show unpublished (with publishAt) or pending without courier
  const inventoryOrders = orders.filter(order => {
    // Don't show if order has courier assigned
    if (order.courierId) return false;
    
    // Don't show if order is not pending
    if (order.status !== 'pending') return false;
    
    const hasPublishAt = order.publishAt !== null && order.publishAt !== undefined;
    
    if (hasPublishAt) {
      // Has publishAt - check if it's in the future
      let publishDate: Date;
      if (order.publishAt && typeof order.publishAt === 'object' && 'seconds' in order.publishAt) {
        publishDate = new Date((order.publishAt as any).seconds * 1000);
      } else if (order.publishAt instanceof Date) {
        publishDate = order.publishAt;
      } else if (order.publishAt) {
        publishDate = new Date(order.publishAt);
      } else {
        return false; // No valid publishAt
      }
      
      const now = new Date();
      // Only show if publish date is in the future
      return publishDate > now;
    } else {
      // No publishAt - it's a draft, show it
      return true;
    }
  });

  const filteredOrders = inventoryOrders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.deliveryAddress.toLowerCase().includes(searchQuery.toLowerCase());
    
    const hasPublishAt = order.publishAt !== null && order.publishAt !== undefined;
    
    if (filterStatus === 'scheduled') {
      return matchesSearch && hasPublishAt;
    } else if (filterStatus === 'published') {
      return matchesSearch && !hasPublishAt;
    }
    
    return matchesSearch;
  });

  // Stats
  const stats = {
    total: inventoryOrders.length,
    scheduled: inventoryOrders.filter(o => o.publishAt !== null && o.publishAt !== undefined).length,
    published: inventoryOrders.filter(o => o.publishAt === null || o.publishAt === undefined).length,
  };

  const handlePublish = async (orderId: string) => {
    try {
      // Remove publishAt to publish immediately - need to use updateDocument directly
      const { updateDocument } = await import('@/lib/firebase');
      await updateDocument('orders', orderId, {
        publishAt: null,
        updatedAt: new Date(),
      });
      showToast.success('Sipariş yayınlandı');
      await loadOrders();
    } catch (error: any) {
      console.error('Error publishing order:', error);
      showToast.error('Sipariş yayınlanamadı', error.message);
    }
  };

  const handleUnpublish = async (orderId: string) => {
    try {
      // Set publishAt to far future to hide from couriers
      const farFuture = new Date();
      farFuture.setFullYear(farFuture.getFullYear() + 100); // 100 yıl sonra
      
      const { updateDocument } = await import('@/lib/firebase');
      await updateDocument('orders', orderId, {
        publishAt: farFuture,
        updatedAt: new Date(),
      });
      showToast.success('Sipariş envanterden kaldırıldı');
      await loadOrders();
    } catch (error: any) {
      console.error('Error unpublishing order:', error);
      showToast.error('Sipariş kaldırılamadı', error.message);
    }
  };

  const handleDelete = async (orderId: string) => {
    try {
      await orderService.cancelOrder(orderId, 'Envanter silindi', 'Çiçekçi tarafından silindi', 'flowerist');
      showToast.success('Sipariş silindi');
      await loadOrders();
    } catch (error: any) {
      console.error('Error deleting order:', error);
      showToast.error('Sipariş silinemedi', error.message);
    }
  };

  const formatPublishDate = (publishAt: Date | undefined) => {
    if (!publishAt) return null;
    
    try {
      let date: Date;
      
      // Handle Firebase Timestamp
      if (publishAt && typeof publishAt === 'object' && 'seconds' in publishAt) {
        date = new Date((publishAt as any).seconds * 1000);
      } else if (publishAt instanceof Date) {
        date = publishAt;
      } else {
        date = new Date(publishAt);
      }
      
      // Check if date is valid
      if (isNaN(date.getTime())) {
        console.error('Invalid date after conversion:', publishAt);
        return null;
      }
      
      return {
        date: date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        time: date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };
    } catch (error) {
      console.error('Error formatting date:', error, publishAt);
      return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/20">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Envanter
          </h1>
          <p className="text-gray-600 dark:text-slate-400">
            Yayınlanmamış ve zamanlanmış siparişleriniz
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
          <button
            onClick={() => setFilterStatus('all')}
            className={cn(
              'p-4 rounded-2xl transition-all',
              filterStatus === 'all'
                ? 'bg-[#2d5a27] text-white shadow-lg'
                : 'bg-white dark:bg-slate-800 hover:shadow-md'
            )}
          >
            <Package className="w-5 h-5 mb-2 mx-auto" />
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs opacity-80">Toplam</p>
          </button>
          
          <button
            onClick={() => setFilterStatus('scheduled')}
            className={cn(
              'p-4 rounded-2xl transition-all',
              filterStatus === 'scheduled'
                ? 'bg-amber-500 text-white shadow-lg'
                : 'bg-white dark:bg-slate-800 hover:shadow-md'
            )}
          >
            <Clock className="w-5 h-5 mb-2 mx-auto" />
            <p className="text-2xl font-bold">{stats.scheduled}</p>
            <p className="text-xs opacity-80">Zamanlanmış</p>
          </button>
          
          <button
            onClick={() => setFilterStatus('published')}
            className={cn(
              'p-4 rounded-2xl transition-all',
              filterStatus === 'published'
                ? 'bg-emerald-500 text-white shadow-lg'
                : 'bg-white dark:bg-slate-800 hover:shadow-md'
            )}
          >
            <Eye className="w-5 h-5 mb-2 mx-auto" />
            <p className="text-2xl font-bold">{stats.published}</p>
            <p className="text-xs opacity-80">Taslak</p>
          </button>
        </div>

        {/* Search & Add */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sipariş ara..."
              className="pl-10 rounded-xl"
            />
          </div>
          <Button
            onClick={() => {
              // Scroll to top before opening modal
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setEditingOrder(null);
              setIsModalOpen(true);
            }}
            className="bg-[#2d5a27] hover:bg-[#234a1f] text-white rounded-xl px-6"
          >
            <Plus className="w-5 h-5 mr-2" />
            Yeni Sipariş
          </Button>
        </div>

        {/* Orders Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#2d5a27]" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">
              {searchQuery ? 'Sipariş bulunamadı' : 'Henüz envanter eklenmemiş'}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Yeni sipariş oluşturun ve yayın tarihini belirleyin
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((order) => {
              const publishInfo = formatPublishDate(order.publishAt);
              
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Header */}
                  <div className="flex items-start gap-3 mb-3">
                    {/* Product Images */}
                    {order.items.length > 0 && order.items[0].image && (
                      <div className="flex-shrink-0">
                        <img 
                          src={order.items[0].image} 
                          alt={order.items[0].name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                        {order.orderNumber}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {order.customerName}
                      </p>
                    </div>
                    
                    <span className={cn(
                      'px-2 py-1 rounded-lg text-xs font-medium flex-shrink-0',
                      order.publishAt !== null && order.publishAt !== undefined
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    )}>
                      {order.publishAt !== null && order.publishAt !== undefined ? 'Zamanlanmış' : 'Taslak'}
                    </span>
                  </div>

                  {/* Order Details */}
                  <div className="space-y-2 mb-3">
                    <div className="text-sm text-gray-600 dark:text-slate-400">
                      <p className="line-clamp-2">{order.deliveryAddress}</p>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>{order.items.length} ürün</span>
                      {order.maxDeliveryFee && (
                        <span>Max: {order.maxDeliveryFee} TL</span>
                      )}
                    </div>

                    {/* Items */}
                    <div className="space-y-1">
                      {order.items.slice(0, 2).map((item) => (
                        <div key={item.id} className="text-xs text-gray-600 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          <span>{item.name} x{item.quantity}</span>
                        </div>
                      ))}
                      {order.items.length > 2 && (
                        <div className="text-xs text-gray-400">
                          +{order.items.length - 2} ürün daha
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Publish Info */}
                  {publishInfo && (
                    <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 mb-3">
                      <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400">
                        <Calendar className="w-4 h-4" />
                        <span>{publishInfo.date}</span>
                        <Clock className="w-4 h-4 ml-2" />
                        <span>{publishInfo.time}</span>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      {(order.publishAt !== null && order.publishAt !== undefined) ? (
                        <Button
                          onClick={() => handlePublish(order.id)}
                          variant="outline"
                          size="sm"
                          className="flex-1 rounded-xl text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Yayınla
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleUnpublish(order.id)}
                          variant="outline"
                          size="sm"
                          className="flex-1 rounded-xl text-amber-600 border-amber-200 hover:bg-amber-50"
                        >
                          <Package className="w-4 h-4 mr-1" />
                          Siparişten Kaldır
                        </Button>
                      )}
                      <Button
                        onClick={() => {
                          // Scroll to top before opening modal
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          setEditingOrder(order);
                          setIsModalOpen(true);
                        }}
                        variant="outline"
                        size="sm"
                        className="flex-1 rounded-xl"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Düzenle
                      </Button>
                    </div>
                    <Button
                      onClick={() => handleDelete(order.id)}
                      variant="outline"
                      size="sm"
                      className="w-full rounded-xl text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Sil
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* New Order Modal */}
      <NewOrderModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingOrder(null);
        }}
        onSuccess={() => {
          loadOrders();
        }}
        editOrder={editingOrder}
      />
    </div>
  );
}
