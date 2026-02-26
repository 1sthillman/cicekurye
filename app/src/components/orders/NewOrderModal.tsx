import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Image as ImageIcon, 
  MapPin, 
  Calendar, 
  Clock,
  User,
  Phone,
  Package,
  CheckCircle2,
  Loader2,
  Trash2,
  Plus,
  DollarSign,
  AlertCircle,
  Navigation,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { showToast } from '@/components/common/ToastProvider';
import { FlowerSuccessBurst } from '@/components/common/FlowerAnimation';
import { useAuth, useUI } from '@/store';
import { orderService } from '@/services/orderService';
import { locationService } from '@/services/locationService';
import { geocodingService } from '@/services/geocodingService';
import { cn } from '@/lib/utils';
import imageCompression from 'browser-image-compression';
import type { Order } from '@/types';

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editOrder?: Order | null;
}

interface OrderItem {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  image?: string;
}

export function NewOrderModal({ isOpen, onClose, onSuccess, editOrder }: NewOrderModalProps) {
  const { user } = useAuth();
  const { setActiveTab } = useUI();
  const [step, setStep] = useState<'items' | 'customer' | 'delivery' | 'success'>('items');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLocationWarning, setShowLocationWarning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Lock body scroll when modal opens AND scroll to top
  useEffect(() => {
    if (isOpen) {
      // Scroll page to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      // Lock body scroll
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.top = '0';
      
      return () => {
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
        document.body.style.top = '';
      };
    }
  }, [isOpen]);
  
  // Check shop location on mount
  useEffect(() => {
    if (isOpen && user) {
      const floweristUser = user as any;
      const hasLocation = floweristUser.shopLat && floweristUser.shopLng && 
                         floweristUser.shopLat !== 0 && floweristUser.shopLng !== 0;
      
      if (!hasLocation) {
        setShowLocationWarning(true);
      }
    }
  }, [isOpen, user]);
  
  // Load edit order data OR reset form
  useEffect(() => {
    if (!isOpen) {
      // Modal closed - don't do anything
      return;
    }
    
    if (editOrder) {
      // EDIT MODE - Load existing order


      // Set items
      const loadedItems = editOrder.items.map((item: any, index: number) => {
        // Eski siparişlerde name/description olmayabilir (bug nedeniyle)
        const itemName = item.name || `Ürün ${index + 1}`;
        const itemDesc = item.description || '';

        return {
          id: item.id || Date.now().toString() + index,
          name: itemName,
          description: itemDesc,
          price: item.price || 0,
          quantity: item.quantity || 1,
          image: item.image || '',
        };
      });

      setItems(loadedItems);
      
      // Set customer
      setCustomer({
        name: editOrder.customerName,
        phone: editOrder.customerPhone,
        address: editOrder.deliveryAddress,
        // Parse address if possible (basic parsing)
        city: '',
        district: '',
        neighborhood: '',
        street: '',
        buildingNo: '',
        floor: '',
        apartment: '',
        addressDetail: '',
        deliveryLat: editOrder.deliveryLat,
        deliveryLng: editOrder.deliveryLng,
        notes: editOrder.notes || '',
      });
      
      // Helper function to convert Firebase Timestamp to Date
      const toDate = (value: any): Date => {
        if (!value) return new Date();
        if (value && typeof value === 'object' && 'seconds' in value) {
          return new Date(value.seconds * 1000);
        }
        if (value instanceof Date) return value;
        return new Date(value);
      };
      
      // Set delivery - ALWAYS use today for delivery date
      const hasPublishAt = editOrder.publishAt !== null && editOrder.publishAt !== undefined;
      
      // Calculate default publish date/time (tomorrow + 1 hour) - LOCAL timezone
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const year = tomorrow.getFullYear();
      const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const day = String(tomorrow.getDate()).padStart(2, '0');
      let publishDate = `${year}-${month}-${day}`;
      
      const now = new Date();
      now.setHours(now.getHours() + 1);
      let publishTime = now.toTimeString().slice(0, 5);
      
      // If order has publishAt, use it
      if (hasPublishAt && editOrder.publishAt) {
        const pubDate = toDate(editOrder.publishAt);
        if (!isNaN(pubDate.getTime())) {
          publishDate = pubDate.toISOString().split('T')[0];
          publishTime = pubDate.toTimeString().slice(0, 5);
        }
      }
      
      setDelivery({
        date: getTodayDate(), // ALWAYS today (LOCAL)
        timeSlot: editOrder.deliveryTimeSlot,
        maxDeliveryFee: editOrder.maxDeliveryFee?.toString() || '50',
        distance: editOrder.distance || 0,
        estimatedTime: editOrder.estimatedTime || 0,
        publishDate,
        publishTime,
        publishNow: !hasPublishAt, // Eğer publishAt varsa zamanlanmış, yoksa hemen
      });
      
      setStep('items');

    } else {
      // NEW ORDER MODE - Reset form

      setStep('items');
      setItems([]);
      setCurrentItem({
        name: '',
        description: '',
        price: '',
        quantity: 1,
        image: '',
        isUploading: false,
      });
      setCustomer({
        name: '',
        phone: '',
        city: '',
        district: '',
        neighborhood: '',
        street: '',
        buildingNo: '',
        floor: '',
        apartment: '',
        addressDetail: '',
        address: '',
        deliveryLat: 0,
        deliveryLng: 0,
        notes: '',
      });
      
      setDelivery({
        date: getTodayDate(), // Teslimat bugün (LOCAL)
        timeSlot: '10:00-12:00',
        maxDeliveryFee: '50',
        distance: 0,
        estimatedTime: 0,
        publishDate: getTomorrowDate(), // Yayın yarın (LOCAL)
        publishTime: getDefaultTime(), // Şu an + 1 saat
        publishNow: false, // VARSAYILAN: Zamanlanmış
      });

    }
  }, [isOpen, editOrder]);
  
  const [items, setItems] = useState<OrderItem[]>([]);
  const [currentItem, setCurrentItem] = useState({
    name: '',
    description: '',
    price: '',
    quantity: 1,
    image: '',
    isUploading: false,
  });
  
  // Debug: Track items state changes
  useEffect(() => {

  }, [items]);
  
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    // Detaylı adres alanları
    city: '',
    district: '',
    neighborhood: '',
    street: '',
    buildingNo: '',
    floor: '',
    apartment: '',
    addressDetail: '', // Açık adres
    // Eski format (geocoding için birleştirilmiş)
    address: '',
    deliveryLat: 0,
    deliveryLng: 0,
    notes: '',
  });
  
  // Helper: Get tomorrow's date (LOCAL timezone)
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  // Helper: Get current time + 1 hour
  const getDefaultTime = () => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    return now.toTimeString().slice(0, 5);
  };
  
  // Helper: Get today's date (LOCAL timezone)
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  const [delivery, setDelivery] = useState({
    date: getTodayDate(), // Teslimat tarihi bugün (LOCAL)
    timeSlot: '10:00-12:00',
    maxDeliveryFee: '50',
    distance: 0,
    estimatedTime: 0,
    publishDate: getTomorrowDate(), // Yayın tarihi YARIN (LOCAL)
    publishTime: getDefaultTime(), // Şu anki saat + 1 saat
    publishNow: false, // VARSAYILAN: Zamanlanmış (kullanıcı isterse hemen yayınlayabilir)
  });

  // Calculate distance when address changes - REMOVED
  // Mesafe hesabı kaldırıldı, sadece adresler gösteriliyor
  const calculateDistance = async () => {
    // Artık mesafe hesaplamıyoruz
    return;
  };

  // Calculate distance when moving to delivery step OR when address changes
  useEffect(() => {
    // Mesafe hesabı kaldırıldı
    // if (step === 'delivery' && customer.address) {
    //   calculateDistance();
    // }
  }, [step, customer.address]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast.error('Lutfen gecerli bir resim dosyasi secin');
      return;
    }

    setCurrentItem(prev => ({ ...prev, isUploading: true }));

    try {
      // Aggressive compression - accept any size, compress to max 800KB
      const options = {
        maxSizeMB: 0.8, // 800KB max
        maxWidthOrHeight: 1200,
        useWebWorker: true,
        fileType: 'image/jpeg',
        initialQuality: 0.8,
      };

      const compressedFile = await imageCompression(file, options);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setCurrentItem(prev => ({ 
          ...prev, 
          image: reader.result as string,
          isUploading: false 
        }));
        showToast.success('Resim yuklendi', `Orijinal: ${(file.size / 1024 / 1024).toFixed(2)} MB → Sıkıştırılmış: ${(compressedFile.size / 1024).toFixed(0)} KB`);
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error('Image compression error:', error);
      showToast.error('Resim yuklenirken hata olustu');
      setCurrentItem(prev => ({ ...prev, isUploading: false }));
    }
  };

  const addItem = () => {
    if (!currentItem.name) {
      showToast.error('Urun adi zorunludur');
      return;
    }

    const newItem: OrderItem = {
      id: Date.now().toString(),
      name: currentItem.name,
      description: currentItem.description,
      price: 0, // Fiyat yok artık
      quantity: currentItem.quantity,
      image: currentItem.image,
    };

    setItems([...items, newItem]);
    setCurrentItem({
      name: '',
      description: '',
      price: '',
      quantity: 1,
      image: '',
      isUploading: false,
    });
    
    showToast.success('Urun eklendi');
  };

  const removeItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const submitOrder = async () => {
    if (items.length === 0) {
      showToast.error('En az bir urun eklemelisiniz');
      return;
    }
    if (!customer.name || !customer.phone || !customer.city || !customer.district || !customer.neighborhood || !customer.street || !customer.buildingNo) {
      showToast.error('Müşteri bilgileri ve adres alanları eksik');
      return;
    }

    setIsSubmitting(true);

    try {
      // Get current user (flowerist) - already available from hook
      if (!user) {
        throw new Error('Kullanici bulunamadi');
      }

      // Prepare order data
      const floweristUser = user as any;
      
      // Calculate publish time
      let publishAt: Date | null = null;
      if (!delivery.publishNow) {
        const [hours, minutes] = delivery.publishTime.split(':');
        publishAt = new Date(delivery.publishDate);
        publishAt.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        
        console.log('📅 Zamanlanmış yayın:', {
          publishNow: delivery.publishNow,
          publishDate: delivery.publishDate,
          publishTime: delivery.publishTime,
          calculatedPublishAt: publishAt,
          calculatedPublishAtString: publishAt.toLocaleString('tr-TR'),
          isFuture: publishAt > new Date(),
          now: new Date().toLocaleString('tr-TR')
        });
        
        // CRITICAL: Verify publishAt is in the future
        if (publishAt <= new Date()) {
          console.warn('⚠️ UYARI: publishAt geçmişte! Kuryeler hemen görecek!');
        }
      } else {
        console.log('✅ Hemen yayınla - publishAt: null');
      }
      
      const orderData: any = {
        floweristId: user.id,
        floweristName: floweristUser.shopName || user.name,
        shopLat: floweristUser.shopLat || 41.0082,
        shopLng: floweristUser.shopLng || 28.9784,
        shopAddress: floweristUser.shopAddress || '',
        customerName: customer.name,
        customerPhone: customer.phone,
        deliveryAddress: customer.address,
        deliveryLat: customer.deliveryLat || 0,
        deliveryLng: customer.deliveryLng || 0,
        deliveryDate: new Date(delivery.date),
        deliveryTimeSlot: delivery.timeSlot,
        publishAt: publishAt, // null if publishNow, Date if scheduled
        distance: delivery.distance,
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          description: item.description,
          price: 0,
          quantity: item.quantity,
          image: item.image || '',
        })),
        totalAmount: 0,
        deliveryFee: parseFloat(delivery.maxDeliveryFee), // ✅ Set initial delivery fee to max
        maxDeliveryFee: parseFloat(delivery.maxDeliveryFee),
        status: 'pending', // ✅ Explicitly set status
        paymentStatus: 'pending', // ✅ Explicitly set payment status
        notes: customer.notes,
        updatedAt: new Date(),
      };
      
      console.log('📦 Sipariş verisi:', {
        orderNumber: editOrder?.orderNumber || 'YENİ',
        publishAt: orderData.publishAt,
        publishNow: delivery.publishNow
      });

      if (editOrder) {
        // UPDATE existing order
        const { updateDocument } = await import('@/lib/firebase');
        await updateDocument('orders', editOrder.id, orderData);
        
        setIsSubmitting(false);
        setStep('success');
        showToast.flowerSuccess('Sipariş başarıyla güncellendi!');
        
        setTimeout(() => {
          onSuccess?.();
          onClose();
          resetForm();
        }, 2000);
      } else {
        // CREATE new order
        orderData.orderNumber = `CK-${Date.now()}`;
        orderData.bids = [];
        
        // Collect images
        const imageFiles: File[] = [];
        for (const item of items) {
          if (item.image && item.image.startsWith('data:')) {
            const response = await fetch(item.image);
            const blob = await response.blob();
            const file = new File([blob], `${item.id}.jpg`, { type: 'image/jpeg' });
            imageFiles.push(file);
          }
        }

        await orderService.createOrder(orderData, imageFiles);

        setIsSubmitting(false);
        setStep('success');
        showToast.flowerSuccess('Sipariş başarıyla oluşturuldu!');
        
        setTimeout(() => {
          onSuccess?.();
          onClose();
          resetForm();
        }, 3000);
      }
    } catch (error: any) {
      console.error('Order creation/update error:', error);
      showToast.error(editOrder ? 'Sipariş güncellenemedi' : 'Sipariş oluşturulamadı', error.message);
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep('items');
    setItems([]);
    setCurrentItem({
      name: '',
      description: '',
      price: '',
      quantity: 1,
      image: '',
      isUploading: false,
    });
    setCustomer({
      name: '',
      phone: '',
      city: '',
      district: '',
      neighborhood: '',
      street: '',
      buildingNo: '',
      floor: '',
      apartment: '',
      addressDetail: '',
      address: '',
      deliveryLat: 0,
      deliveryLng: 0,
      notes: '',
    });
    
    setDelivery({
      date: getTodayDate(), // Teslimat bugün (LOCAL)
      timeSlot: '10:00-12:00',
      maxDeliveryFee: '50',
      distance: 0,
      estimatedTime: 0,
      publishDate: getTomorrowDate(), // Yayın yarın (LOCAL)
      publishTime: getDefaultTime(), // Şu an + 1 saat
      publishNow: false, // VARSAYILAN: Zamanlanmış
    });
  };

  const timeSlots = [
    '00:00-02:00',
    '02:00-04:00',
    '04:00-06:00',
    '06:00-08:00',
    '08:00-10:00',
    '10:00-12:00',
    '12:00-14:00',
    '14:00-16:00',
    '16:00-18:00',
    '18:00-20:00',
    '20:00-22:00',
    '22:00-00:00',
  ];

  if (!isOpen) return null;

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Location Warning Modal */}
          {showLocationWarning && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[10001] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl p-6 max-w-md w-full relative z-[10002]"
              >
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Dükkan Konumu Gerekli
                </h3>
                <p className="text-sm text-gray-600">
                  Sipariş oluşturmadan önce dükkanınızın konumunu ayarlamanız gerekiyor. 
                  Bu sayede kuryeler mesafeyi görebilir ve size daha iyi teklifler verebilir.
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowLocationWarning(false);
                  onClose();
                }}
                className="flex-1 rounded-xl"
              >
                İptal
              </Button>
              <Button
                onClick={() => {
                  setShowLocationWarning(false);
                  onClose();
                  setActiveTab('settings');
                }}
                className="flex-1 bg-[#2d5a27] hover:bg-[#234a1f] text-white rounded-xl"
              >
                <Settings className="w-4 h-4 mr-2" />
                Ayarlara Git
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm overflow-y-auto"
        onClick={onClose}
      >
        <div className="min-h-screen flex items-center sm:items-start justify-center p-2 sm:p-4 py-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl w-full max-w-2xl shadow-2xl flex flex-col my-auto relative z-[10000]"
            style={{ 
              maxHeight: 'calc(100vh - 2rem)',
              height: 'auto'
            }}
          >
            {step === 'success' ? (
            <div className="p-8 sm:p-12 flex flex-col items-center justify-center">
              <FlowerSuccessBurst />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-6 text-center">
                {editOrder ? 'Sipariş Güncellendi!' : 'Sipariş Oluşturuldu!'}
              </h2>
              <p className="text-gray-500 dark:text-slate-400 text-center mt-2">
                {editOrder ? 'Siparişiniz başarıyla güncellendi.' : 'Siparişiniz başarıyla kaydedildi.'}
              </p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center justify-between p-3 sm:p-6 border-b border-gray-100 dark:border-slate-700 flex-shrink-0">
                <div>
                  <h2 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white">
                    {editOrder ? 'Siparişi Düzenle' : 'Yeni Sipariş'}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">Adım {step === 'items' ? '1' : step === 'customer' ? '2' : '3'} / 3</p>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-gray-900 dark:text-white" />
                </button>
              </div>

              {/* Progress */}
              <div className="flex px-3 sm:px-6 pt-3 sm:pt-4 gap-2 flex-shrink-0">
                {['items', 'customer', 'delivery'].map((s, i) => (
                  <div key={s} className="flex-1 flex items-center gap-2">
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
                      step === s 
                        ? 'bg-[#2d5a27] text-white' 
                        : ['items', 'customer', 'delivery'].indexOf(step) > i
                          ? 'bg-emerald-500 text-white'
                          : 'bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-slate-400'
                    )}>
                      {['items', 'customer', 'delivery'].indexOf(step) > i ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        i + 1
                      )}
                    </div>
                    {i < 2 && (
                      <div className={cn(
                        'flex-1 h-1 rounded-full',
                        ['items', 'customer', 'delivery'].indexOf(step) > i ? 'bg-emerald-500' : 'bg-gray-100 dark:bg-slate-700'
                      )} />
                    )}
                  </div>
                ))}
              </div>

              {/* Content - Scrollable with proper height */}
              <div 
                className="overflow-y-auto overscroll-contain"
                style={{ 
                  maxHeight: 'calc(100vh - 16rem)',
                  minHeight: '300px'
                }}
              >
                <div className="p-3 sm:p-6">{/* Content padding */}
                  {step === 'items' && (
                  <div className="space-y-4">
                    {/* Add Item Form */}
                    <div className="bg-gray-50 rounded-xl p-4 space-y-4">
                      <h3 className="font-medium text-gray-900">Urun Ekle</h3>
                      
                      {/* Image Upload */}
                      <div>
                        <Label>Urun Gorseli (Istege Bagli)</Label>
                        <div className="mt-2">
                          {currentItem.image ? (
                            <div className="relative w-24 h-24 rounded-xl overflow-hidden">
                              <img 
                                src={currentItem.image} 
                                alt="Preview" 
                                className="w-full h-full object-cover"
                              />
                              <button
                                onClick={() => setCurrentItem(prev => ({ ...prev, image: '' }))}
                                className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => fileInputRef.current?.click()}
                              disabled={currentItem.isUploading}
                              className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-[#2d5a27] hover:bg-[#2d5a27]/5 transition-colors"
                            >
                              {currentItem.isUploading ? (
                                <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                              ) : (
                                <>
                                  <ImageIcon className="w-6 h-6 text-gray-400" />
                                  <span className="text-xs text-gray-500">Resim</span>
                                </>
                              )}
                            </button>
                          )}
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <Label>Urun Adi *</Label>
                          <Input
                            value={currentItem.name}
                            onChange={(e) => setCurrentItem(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Orn: Kirmizi Gul Buketi"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Aciklama</Label>
                          <Input
                            value={currentItem.description}
                            onChange={(e) => setCurrentItem(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Orn: 11 adet kirmizi gul"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Adet</Label>
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              onClick={() => setCurrentItem(prev => ({ ...prev, quantity: Math.max(1, prev.quantity - 1) }))}
                              className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                            >
                              -
                            </button>
                            <span className="w-10 text-center font-medium">{currentItem.quantity}</span>
                            <button
                              onClick={() => setCurrentItem(prev => ({ ...prev, quantity: prev.quantity + 1 }))}
                              className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>

                      <Button
                        onClick={addItem}
                        variant="outline"
                        className="w-full rounded-xl"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Urun Ekle
                      </Button>
                    </div>

                    {/* Items List */}
                    {items.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="font-medium text-gray-900">Eklenen Urunler</h3>
                        {items.map((item) => (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl"
                          >
                            {item.image ? (
                              <img src={item.image} alt="" className="w-12 h-12 rounded-lg object-cover" />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                                <Package className="w-5 h-5 text-gray-400" />
                              </div>
                            )}
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{item.name || 'İsimsiz Ürün'}</p>
                              <p className="text-sm text-gray-500">{item.quantity || 1} adet</p>
                              {item.description && (
                                <p className="text-xs text-gray-400 mt-0.5">{item.description}</p>
                              )}
                            </div>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </motion.div>
                        ))}
                        
                        <div className="flex items-center justify-between p-3 bg-[#2d5a27]/5 rounded-xl">
                          <span className="font-medium text-gray-700">Toplam Urun</span>
                          <span className="text-xl font-bold text-[#2d5a27]">{items.length} adet</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {step === 'customer' && (
                  <div className="space-y-4">
                    <div>
                      <Label>Müşteri Adı *</Label>
                      <div className="relative mt-1">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          value={customer.name}
                          onChange={(e) => setCustomer(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Ahmet Yilmaz"
                          className="pl-10"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label>Telefon *</Label>
                      <div className="relative mt-1">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          value={customer.phone}
                          onChange={(e) => setCustomer(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="+90 532 123 4567"
                          className="pl-10"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label>Teslimat Adresi *</Label>
                      <p className="text-xs text-gray-500 mt-1 mb-3">
                        Detaylı adres bilgilerini girin. Konum otomatik hesaplanacak.
                      </p>
                      
                      {/* İl & İlçe */}
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <Label className="text-xs">İl *</Label>
                          <Input
                            value={customer.city}
                            onChange={(e) => {
                              const city = e.target.value;
                              setCustomer(prev => ({ 
                                ...prev, 
                                city,
                                address: `${prev.street} ${prev.buildingNo}, ${prev.neighborhood}, ${prev.district}, ${city}`.trim()
                              }));
                            }}
                            placeholder="İstanbul"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">İlçe *</Label>
                          <Input
                            value={customer.district}
                            onChange={(e) => {
                              const district = e.target.value;
                              setCustomer(prev => ({ 
                                ...prev, 
                                district,
                                address: `${prev.street} ${prev.buildingNo}, ${prev.neighborhood}, ${district}, ${prev.city}`.trim()
                              }));
                            }}
                            placeholder="Kadıköy"
                            className="mt-1"
                          />
                        </div>
                      </div>
                      
                      {/* Mahalle */}
                      <div className="mb-3">
                        <Label className="text-xs">Mahalle *</Label>
                        <Input
                          value={customer.neighborhood}
                          onChange={(e) => {
                            const neighborhood = e.target.value;
                            setCustomer(prev => ({ 
                              ...prev, 
                              neighborhood,
                              address: `${prev.street} ${prev.buildingNo}, ${neighborhood}, ${prev.district}, ${prev.city}`.trim()
                            }));
                          }}
                          placeholder="Moda Mahallesi"
                          className="mt-1"
                        />
                      </div>
                      
                      {/* Sokak/Cadde & Bina No */}
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <Label className="text-xs">Sokak/Cadde *</Label>
                          <Input
                            value={customer.street}
                            onChange={(e) => {
                              const street = e.target.value;
                              setCustomer(prev => ({ 
                                ...prev, 
                                street,
                                address: `${street} ${prev.buildingNo}, ${prev.neighborhood}, ${prev.district}, ${prev.city}`.trim()
                              }));
                            }}
                            placeholder="Moda Caddesi"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Bina No *</Label>
                          <Input
                            value={customer.buildingNo}
                            onChange={(e) => {
                              const buildingNo = e.target.value;
                              setCustomer(prev => ({ 
                                ...prev, 
                                buildingNo,
                                address: `${prev.street} ${buildingNo}, ${prev.neighborhood}, ${prev.district}, ${prev.city}`.trim()
                              }));
                            }}
                            placeholder="45"
                            className="mt-1"
                          />
                        </div>
                      </div>
                      
                      {/* Kat & Daire */}
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <Label className="text-xs">Kat</Label>
                          <Input
                            value={customer.floor}
                            onChange={(e) => setCustomer(prev => ({ ...prev, floor: e.target.value }))}
                            placeholder="3"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Daire No</Label>
                          <Input
                            value={customer.apartment}
                            onChange={(e) => setCustomer(prev => ({ ...prev, apartment: e.target.value }))}
                            placeholder="12"
                            className="mt-1"
                          />
                        </div>
                      </div>
                      
                      {/* Açık Adres */}
                      <div>
                        <Label className="text-xs">Açık Adres (Tarif)</Label>
                        <div className="relative mt-1">
                          <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                          <textarea
                            value={customer.addressDetail}
                            onChange={(e) => setCustomer(prev => ({ ...prev, addressDetail: e.target.value }))}
                            placeholder="Orn: Yeşil kapılı bina, karşıda market var..."
                            className="w-full pl-10 pr-3 py-2 border rounded-xl min-h-[70px] resize-none focus:ring-2 focus:ring-[#2d5a27]/20 focus:border-[#2d5a27] outline-none text-sm"
                          />
                        </div>
                      </div>
                      
                      {/* Adres Önizleme */}
                      {customer.address && (
                        <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                          <p className="text-xs text-emerald-700 font-medium mb-1">📍 Tam Adres:</p>
                          <p className="text-sm text-emerald-900">{customer.address}</p>
                          {customer.floor && customer.apartment && (
                            <p className="text-xs text-emerald-700 mt-1">Kat: {customer.floor}, Daire: {customer.apartment}</p>
                          )}
                        </div>
                      )}
                    </div>


                    
                    <div>
                      <Label>Not (Istege Bagli)</Label>
                      <textarea
                        value={customer.notes}
                        onChange={(e) => setCustomer(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Kapida odeme, zil calmayin..."
                        className="w-full px-3 py-2 border rounded-xl min-h-[60px] resize-none focus:ring-2 focus:ring-[#2d5a27]/20 focus:border-[#2d5a27] outline-none"
                      />
                    </div>
                  </div>
                )}

                {step === 'delivery' && (
                  <div className="space-y-4">
                    {/* Shop & Delivery Location Info */}
                    <div className="bg-blue-50 rounded-xl p-4 space-y-3">
                      <h4 className="font-medium text-blue-900 flex items-center gap-2">
                        <Navigation className="w-4 h-4" />
                        Adres Bilgileri
                      </h4>
                      
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-xs text-blue-700 font-medium">Dükkanınız</p>
                            <p className="text-sm text-blue-900">
                              {(user as any)?.shopAddress || 'Adres belirtilmemiş'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-xs text-emerald-700 font-medium">Teslimat Adresi</p>
                            <p className="text-sm text-gray-900">
                              {customer.address || 'Adres girilmedi'}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="pt-2 border-t border-blue-200">
                        <p className="text-xs text-blue-600">
                          Kurye önce dükkanınıza gelecek, ürünü alacak ve müşteriye teslim edecek.
                        </p>
                      </div>
                    </div>

                    <div>
                      <Label>Teslimat Tarihi</Label>
                      <p className="text-xs text-gray-500 mt-1 mb-2">
                        Varsayılan bugün, isterseniz değiştirebilirsiniz
                      </p>
                      <div className="relative mt-1">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          type="date"
                          value={delivery.date}
                          onChange={(e) => setDelivery(prev => ({ ...prev, date: e.target.value }))}
                          min={getTodayDate()}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label>Teslimat Saati</Label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">
                        {timeSlots.map((slot) => (
                          <button
                            key={slot}
                            onClick={() => setDelivery(prev => ({ ...prev, timeSlot: slot }))}
                            className={cn(
                              'px-3 py-2 rounded-xl text-sm font-medium transition-all',
                              delivery.timeSlot === slot
                                ? 'bg-[#2d5a27] text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            )}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Publish Time */}
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl space-y-3">
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-blue-600" />
                        <h4 className="font-medium text-blue-900 dark:text-blue-100">Yayın Zamanı</h4>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={delivery.publishNow}
                          onCheckedChange={(checked) => {
                            console.log('🔄 Switch değişti:', { 
                              eski: delivery.publishNow, 
                              yeni: checked,
                              publishDate: delivery.publishDate,
                              publishTime: delivery.publishTime
                            });
                            
                            // When switching to scheduled mode, reset to tomorrow + 1 hour
                            if (!checked) {
                              const tomorrow = new Date();
                              tomorrow.setDate(tomorrow.getDate() + 1);
                              const year = tomorrow.getFullYear();
                              const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
                              const day = String(tomorrow.getDate()).padStart(2, '0');
                              const newPublishDate = `${year}-${month}-${day}`;
                              
                              const now = new Date();
                              now.setHours(now.getHours() + 1);
                              const newPublishTime = now.toTimeString().slice(0, 5);
                              
                              console.log('📅 Tarihler sıfırlandı:', {
                                publishDate: newPublishDate,
                                publishTime: newPublishTime,
                                calculatedDate: new Date(newPublishDate + 'T' + newPublishTime).toLocaleString('tr-TR')
                              });
                              
                              setDelivery(prev => ({ 
                                ...prev, 
                                publishNow: checked,
                                publishDate: newPublishDate,
                                publishTime: newPublishTime
                              }));
                            } else {
                              setDelivery(prev => ({ ...prev, publishNow: checked }));
                            }
                          }}
                        />
                        <span className="text-sm text-blue-900 dark:text-blue-100">
                          {delivery.publishNow ? 'Hemen yayınla' : 'Zamanla'}
                        </span>
                      </div>
                      
                      {!delivery.publishNow && (
                        <div className="grid grid-cols-2 gap-3 pt-2">
                          <div>
                            <Label className="text-blue-900 dark:text-blue-100">Tarih</Label>
                            <Input
                              type="date"
                              value={delivery.publishDate}
                              onChange={(e) => setDelivery(prev => ({ ...prev, publishDate: e.target.value }))}
                              min={getTodayDate()}
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-blue-900 dark:text-blue-100">Saat</Label>
                            <Input
                              type="time"
                              value={delivery.publishTime}
                              onChange={(e) => setDelivery(prev => ({ ...prev, publishTime: e.target.value }))}
                              className="mt-1"
                            />
                          </div>
                        </div>
                      )}
                      
                      <p className="text-xs text-blue-700 dark:text-blue-300">
                        {delivery.publishNow 
                          ? 'Sipariş oluşturulduğunda kuryeler hemen görebilir'
                          : (() => {
                              const selectedDate = new Date(delivery.publishDate + 'T' + delivery.publishTime);
                              const now = new Date();
                              const isPast = selectedDate <= now;
                              
                              if (isPast) {
                                return `⚠️ SEÇİLEN ZAMAN GEÇMİŞTE! Kuryeler hemen görecek. Lütfen gelecek bir tarih seçin.`;
                              }
                              
                              const diffMinutes = Math.round((selectedDate.getTime() - now.getTime()) / 1000 / 60);
                              const diffHours = Math.floor(diffMinutes / 60);
                              const remainingMinutes = diffMinutes % 60;
                              
                              if (diffHours > 0) {
                                return `Sipariş ${diffHours} saat ${remainingMinutes} dakika sonra yayınlanacak (${selectedDate.toLocaleString('tr-TR')})`;
                              } else {
                                return `Sipariş ${diffMinutes} dakika sonra yayınlanacak (${selectedDate.toLocaleString('tr-TR')})`;
                              }
                            })()
                        }
                      </p>
                    </div>

                    {/* Maksimum Kurye Ücreti */}
                    <div>
                      <Label>Maksimum Kurye Ucreti (TL) *</Label>
                      <p className="text-xs text-gray-500 mt-1 mb-2">
                        Kuryeler bu tutara kadar teklif verebilir. Daha düşük teklifler önceliklidir.
                      </p>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          type="number"
                          value={delivery.maxDeliveryFee}
                          onChange={(e) => setDelivery(prev => ({ ...prev, maxDeliveryFee: e.target.value }))}
                          placeholder="50"
                          min="20"
                          max="200"
                          className="pl-10"
                        />
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        {[30, 40, 50, 60, 75].map((amount) => (
                          <button
                            key={amount}
                            onClick={() => setDelivery(prev => ({ ...prev, maxDeliveryFee: amount.toString() }))}
                            className={cn(
                              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                              delivery.maxDeliveryFee === amount.toString()
                                ? 'bg-[#2d5a27] text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            )}
                          >
                            TL {amount}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="p-4 bg-gray-50 rounded-xl space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Ürünler</span>
                        <span className="font-medium">{items.length} adet</span>
                      </div>
                      {delivery.distance > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Mesafe</span>
                          <span className="font-medium">{delivery.distance} km</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Maks. Kurye Ücreti</span>
                        <span className="font-medium">TL {delivery.maxDeliveryFee}</span>
                      </div>
                      <div className="pt-2 border-t border-gray-200">
                        <p className="text-xs text-gray-500 mb-2">
                          Kuryeler teklif verecek. En uygun teklifi seçebilirsiniz.
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900">Kurye Ücreti</span>
                          <span className="text-xl font-bold text-[#2d5a27]">
                            Teklif Bekliyor
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                </div>
              </div>

              {/* Footer - Fixed at bottom */}
              <div className="flex items-center justify-between p-3 sm:p-6 border-t border-gray-100 dark:border-slate-700 flex-shrink-0 bg-white dark:bg-slate-900 gap-2 sm:gap-4">
                {step !== 'items' ? (
                  <Button
                    variant="outline"
                    onClick={() => setStep(step === 'customer' ? 'items' : 'customer')}
                    className="rounded-xl flex-1 sm:flex-initial"
                  >
                    Geri
                  </Button>
                ) : (
                  <div className="hidden sm:block" />
                )}
                
                {step === 'items' && (
                  <Button
                    onClick={() => setStep('customer')}
                    disabled={items.length === 0}
                    className="bg-[#2d5a27] hover:bg-[#234a1f] rounded-xl flex-1 sm:flex-initial"
                  >
                    Devam Et
                  </Button>
                )}
                
                {step === 'customer' && (
                  <Button
                    onClick={() => setStep('delivery')}
                    disabled={!customer.name || !customer.phone || !customer.city || !customer.district || !customer.neighborhood || !customer.street || !customer.buildingNo}
                    className="bg-[#2d5a27] hover:bg-[#234a1f] rounded-xl flex-1 sm:flex-initial"
                  >
                    Devam Et
                  </Button>
                )}
                
                {step === 'delivery' && (
                  <Button
                    onClick={submitOrder}
                    disabled={isSubmitting}
                    className="bg-[#2d5a27] hover:bg-[#234a1f] rounded-xl flex-1 sm:flex-initial"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Gonderiliyor...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Siparişi Oluştur
                      </>
                    )}
                  </Button>
                )}
              </div>
            </>
          )}
          </motion.div>
        </div>
      </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
