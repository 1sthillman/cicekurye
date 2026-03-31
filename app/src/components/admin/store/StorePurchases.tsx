import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { collection, query, orderBy, getDocs, doc, updateDoc, where, setDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { 
  ShoppingCart, Check, X, Clock, Package, User, 
  DollarSign, Calendar, Filter, Search
} from 'lucide-react';
import { showToast } from '@/components/common/ToastProvider';

interface StorePurchase {
  id: string;
  productId: string;
  productTitle?: string;
  userId: string;
  userName: string;
  userRole: 'flowerist' | 'courier';
  quantity: number;
  totalPrice: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  createdAt: Date;
  updatedAt?: Date;
  adminNote?: string;
}

export function StorePurchases() {
  const [purchases, setPurchases] = useState<StorePurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadPurchases();
  }, []);

  const loadPurchases = async () => {
    try {
      setLoading(true);
      const purchasesRef = collection(db, 'store_purchases');
      const q = query(purchasesRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as StorePurchase[];
      
      // Get product titles
      const productsRef = collection(db, 'store_products');
      const productsSnapshot = await getDocs(productsRef);
      const productsMap = new Map();
      productsSnapshot.docs.forEach(doc => {
        productsMap.set(doc.id, doc.data().title);
      });
      
      // Add product titles to purchases
      data.forEach(purchase => {
        purchase.productTitle = productsMap.get(purchase.productId) || 'Bilinmeyen Ürün';
      });
      
      setPurchases(data);
    } catch (error) {
      console.error('Satın almalar yüklenemedi:', error);
      showToast.error('Satın almalar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (purchaseId: string) => {
    try {
      const purchase = purchases.find(p => p.id === purchaseId);
      if (!purchase) return;

      // 1. Update purchase status
      await updateDoc(doc(db, 'store_purchases', purchaseId), {
        status: 'approved',
        updatedAt: new Date(),
      });

      // 2. Update product stock
      const productRef = doc(db, 'store_products', purchase.productId);
      const productSnap = await getDoc(productRef);
      
      if (productSnap.exists()) {
        const productData = productSnap.data();
        const currentStock = productData.stock || 0;
        const newStock = Math.max(0, currentStock - purchase.quantity);
        
        await updateDoc(productRef, {
          stock: newStock
        });
        
        console.log(`✅ Stok güncellendi: ${currentStock} → ${newStock}`);
      }

      // 3. Send notification to user
      const notificationData = {
        userId: purchase.userId,
        title: '✅ Satın Alma Onaylandı',
        message: `${purchase.productTitle} ürününüz için satın alma talebiniz onaylandı! Ürün en kısa sürede size ulaştırılacaktır.`,
        type: 'success',
        isRead: false,
        createdAt: new Date(),
      };
      
      await setDoc(doc(collection(db, 'notifications')), notificationData);
      console.log('✅ Bildirim gönderildi:', purchase.userName);

      showToast.success('✅ Satın alma onaylandı, kullanıcıya bildirim gönderildi');
      await loadPurchases();
    } catch (error) {
      console.error('❌ Onaylama hatası:', error);
      showToast.error('Onaylama başarısız: ' + (error as Error).message);
    }
  };

  const handleReject = async (purchaseId: string) => {
    const reason = prompt('Reddetme sebebini girin:');
    if (!reason) return;
    
    try {
      const purchase = purchases.find(p => p.id === purchaseId);
      if (!purchase) return;

      await updateDoc(doc(db, 'store_purchases', purchaseId), {
        status: 'rejected',
        adminNote: reason,
        updatedAt: new Date(),
      });

      // Send notification to user
      const notificationData = {
        userId: purchase.userId,
        title: '❌ Satın Alma Reddedildi',
        message: `${purchase.productTitle} ürününüz için satın alma talebiniz reddedildi. Sebep: ${reason}`,
        type: 'error',
        isRead: false,
        createdAt: new Date(),
      };
      
      await setDoc(doc(collection(db, 'notifications')), notificationData);
      console.log('✅ Red bildirimi gönderildi:', purchase.userName);
      
      showToast.success('❌ Satın alma reddedildi, kullanıcıya bildirim gönderildi');
      await loadPurchases();
    } catch (error) {
      console.error('Reddetme hatası:', error);
      showToast.error('Reddetme başarısız');
    }
  };

  const handleComplete = async (purchaseId: string) => {
    try {
      await updateDoc(doc(db, 'store_purchases', purchaseId), {
        status: 'completed',
        updatedAt: new Date(),
      });
      
      showToast.success('✅ Satın alma tamamlandı');
      await loadPurchases();
    } catch (error) {
      console.error('Tamamlama hatası:', error);
      showToast.error('Tamamlama başarısız');
    }
  };

  const filteredPurchases = purchases.filter(purchase => {
    const matchesFilter = filter === 'all' || purchase.status === filter;
    const matchesSearch = 
      purchase.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      purchase.productTitle?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: purchases.length,
    pending: purchases.filter(p => p.status === 'pending').length,
    approved: purchases.filter(p => p.status === 'approved').length,
    rejected: purchases.filter(p => p.status === 'rejected').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-slate-400">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-slate-900 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Satın Alma Talepleri</h1>
            <p className="text-purple-100 mt-1">Mağaza ürün satın alma taleplerini yönetin</p>
          </div>
          <ShoppingCart className="w-10 h-10 text-white" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Toplam</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
              </div>
              <Package className="w-10 h-10 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Bekleyen</p>
                <p className="text-3xl font-bold text-yellow-400 mt-1">{stats.pending}</p>
              </div>
              <Clock className="w-10 h-10 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Onaylanan</p>
                <p className="text-3xl font-bold text-green-400 mt-1">{stats.approved}</p>
              </div>
              <Check className="w-10 h-10 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Reddedilen</p>
                <p className="text-3xl font-bold text-red-400 mt-1">{stats.rejected}</p>
              </div>
              <X className="w-10 h-10 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Kullanıcı veya ürün ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div className="flex gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status as any)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                filter === status
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              {status === 'all' ? 'Tümü' : 
               status === 'pending' ? 'Bekleyen' :
               status === 'approved' ? 'Onaylanan' : 'Reddedilen'}
            </button>
          ))}
        </div>
      </div>

      {/* Purchases List */}
      <div className="space-y-4">
        {filteredPurchases.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="py-12 text-center">
              <ShoppingCart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg">
                {searchTerm ? 'Satın alma bulunamadı' : 'Henüz satın alma talebi yok'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredPurchases.map((purchase) => (
            <Card key={purchase.id} className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-all">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Info */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-white">{purchase.productTitle}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <User className="w-4 h-4 text-slate-400" />
                          <span className="text-slate-300">{purchase.userName}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            purchase.userRole === 'flowerist' 
                              ? 'bg-pink-900 text-pink-200' 
                              : 'bg-purple-900 text-purple-200'
                          }`}>
                            {purchase.userRole === 'flowerist' ? 'Çiçekçi' : 'Kurye'}
                          </span>
                        </div>
                      </div>
                      
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        purchase.status === 'pending' ? 'bg-yellow-900 text-yellow-200' :
                        purchase.status === 'approved' ? 'bg-green-900 text-green-200' :
                        purchase.status === 'rejected' ? 'bg-red-900 text-red-200' :
                        'bg-blue-900 text-blue-200'
                      }`}>
                        {purchase.status === 'pending' ? 'Bekliyor' :
                         purchase.status === 'approved' ? 'Onaylandı' :
                         purchase.status === 'rejected' ? 'Reddedildi' : 'Tamamlandı'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Package className="w-4 h-4" />
                        <span>Adet: {purchase.quantity}</span>
                      </div>
                      <div className="flex items-center gap-2 text-green-400">
                        <DollarSign className="w-4 h-4" />
                        <span className="font-bold">₺{purchase.totalPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400">
                        <Calendar className="w-4 h-4" />
                        <span>{purchase.createdAt.toLocaleDateString('tr-TR')}</span>
                      </div>
                    </div>

                    {purchase.adminNote && (
                      <div className="bg-red-900/20 border border-red-700 rounded-lg p-3">
                        <p className="text-red-200 text-sm">
                          <strong>Admin Notu:</strong> {purchase.adminNote}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  {purchase.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleApprove(purchase.id)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        Onayla
                      </Button>
                      <Button
                        onClick={() => handleReject(purchase.id)}
                        variant="outline"
                        className="border-red-600 text-red-400 hover:bg-red-900/20"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Reddet
                      </Button>
                    </div>
                  )}
                  
                  {purchase.status === 'approved' && (
                    <Button
                      onClick={() => handleComplete(purchase.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Tamamla
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
