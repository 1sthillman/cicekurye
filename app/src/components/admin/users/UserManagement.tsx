import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { adminService } from '@/services/adminService';
import type { Flowerist, Courier } from '@/types';
import { 
  Users, Search, CheckCircle, XCircle, Ban, Mail, Phone, MapPin, 
  TrendingUp, Wallet, Edit, Eye, X, Save, Trash2, Shield, User
} from 'lucide-react';
import { showToast } from '@/components/common/ToastProvider';

type UserRole = 'flowerist' | 'courier';

interface EditModalProps {
  user: Flowerist | Courier;
  onClose: () => void;
  onSave: (userId: string, data: any) => void;
  role: UserRole;
}

function EditUserModal({ user, onClose, onSave, role }: EditModalProps) {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    isActive: user.isActive,
    isVerified: (user as any).isVerified || false,
    balance: (user as any).balance || 0,
    shopName: role === 'flowerist' ? (user as Flowerist).shopName : '',
    shopAddress: role === 'flowerist' ? (user as Flowerist).shopAddress : '',
    vehicleType: role === 'courier' ? (user as Courier).vehicleType : '',
    plateNumber: role === 'courier' ? (user as Courier).plateNumber : '',
  });
  const [showIdPhotos, setShowIdPhotos] = useState(false);

  // DOĞRU FIELD İSİMLERİ
  const idFrontUrl = (user as any).idCardFront || (user as any).idCardFrontUrl;
  const idBackUrl = (user as any).idCardBack || (user as any).idCardBackUrl;
  const hasIdPhotos = !!(idFrontUrl || idBackUrl);

  // Modal açıldığında bakiyeyi logla
  useEffect(() => {
    console.log('📝 Modal açıldı - Kullanıcı:', user.name);
    console.log('💰 Mevcut bakiye:', (user as any).balance || 0);
    console.log('🆔 Kimlik fotoğrafları:', { 
      front: !!idFrontUrl, 
      back: !!idBackUrl,
      frontUrl: idFrontUrl,
      backUrl: idBackUrl 
    });
    console.log('📄 Tüm kullanıcı verisi:', user);
  }, []);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700">
        <div className="sticky top-0 bg-slate-800 border-b border-slate-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Kullanıcı Düzenle</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave(user.id, formData); }} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Ad Soyad</label>
            <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Telefon</label>
            <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Bakiye (₺)</label>
            <input type="number" step="0.01" value={formData.balance} 
              onChange={(e) => setFormData({ ...formData, balance: parseFloat(e.target.value) })}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          {role === 'flowerist' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Dükkan Adı</label>
                <input type="text" value={formData.shopName} 
                  onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Dükkan Adresi</label>
                <textarea value={formData.shopAddress} rows={3}
                  onChange={(e) => setFormData({ ...formData, shopAddress: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
            </>
          )}
          {role === 'courier' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Araç Tipi</label>
                <select value={formData.vehicleType} 
                  onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="motorcycle">Motosiklet</option>
                  <option value="bicycle">Bisiklet</option>
                  <option value="car">Araba</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Plaka</label>
                <input type="text" value={formData.plateNumber} 
                  onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
            </>
          )}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-slate-300">
              <input type="checkbox" checked={formData.isActive} 
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-5 h-5 text-blue-600 rounded" />
              <span>Aktif</span>
            </label>
            <label className="flex items-center gap-2 text-slate-300">
              <input type="checkbox" checked={formData.isVerified} 
                onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                className="w-5 h-5 text-blue-600 rounded" />
              <span>Onaylı</span>
            </label>
          </div>

          {/* Kimlik Fotoğrafları */}
          {hasIdPhotos && (
            <div className="bg-purple-900/20 border-2 border-purple-600 rounded-xl p-4">
              <button
                type="button"
                data-id-photos-toggle
                onClick={() => setShowIdPhotos(!showIdPhotos)}
                className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-bold transition-colors flex items-center justify-center gap-2 text-base shadow-lg"
              >
                <Eye className="w-6 h-6" />
                {showIdPhotos ? '🔒 Kimlik Fotoğraflarını Gizle' : '🆔 KİMLİK FOTOĞRAFLARINI GÖSTER'}
              </button>
              
              {showIdPhotos && (
                <div className="mt-4 space-y-4">
                  {idFrontUrl && (
                    <div className="bg-slate-700 p-3 rounded-lg">
                      <label className="block text-sm font-bold text-white mb-2 flex items-center gap-2">
                        <span className="text-2xl">📄</span> Kimlik Ön Yüz
                      </label>
                      <img 
                        src={idFrontUrl} 
                        alt="Kimlik Ön Yüz" 
                        className="w-full rounded-lg border-4 border-purple-500 shadow-xl"
                        onError={(e) => {
                          console.error('❌ Ön yüz fotoğrafı yüklenemedi:', idFrontUrl);
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzMzMyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkZvdG/EnyByYWYgeXVrbGVuZW1lZGk8L3RleHQ+PC9zdmc+';
                        }}
                      />
                    </div>
                  )}
                  {idBackUrl && (
                    <div className="bg-slate-700 p-3 rounded-lg">
                      <label className="block text-sm font-bold text-white mb-2 flex items-center gap-2">
                        <span className="text-2xl">📄</span> Kimlik Arka Yüz
                      </label>
                      <img 
                        src={idBackUrl} 
                        alt="Kimlik Arka Yüz" 
                        className="w-full rounded-lg border-4 border-purple-500 shadow-xl"
                        onError={(e) => {
                          console.error('❌ Arka yüz fotoğrafı yüklenemedi:', idBackUrl);
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzMzMyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkZvdG/EnyByYWYgeXVrbGVuZW1lZGk8L3RleHQ+PC9zdmc+';
                        }}
                      />
                    </div>
                  )}
                  
                  {/* Kimlik Onaylama/Reddetme Butonları */}
                  {!(user as any).isVerified && (
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button
                        type="button"
                        onClick={async () => {
                          if (confirm('Bu kullanıcının kimliğini ONAYLAMAK istediğinizden emin misiniz?')) {
                            try {
                              await adminService.verifyUser(user.id, true, 'Kimlik fotoğrafları onaylandı');
                              showToast.success('✅ Kimlik onaylandı');
                              onClose();
                              window.location.reload();
                            } catch (error) {
                              showToast.error('Onaylama başarısız');
                            }
                          }
                        }}
                        className="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold transition-colors flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-5 h-5" />
                        KİMLİĞİ ONAYLA
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const reason = prompt('Kimlik reddetme sebebini girin:');
                          if (reason) {
                            try {
                              await adminService.verifyUser(user.id, false, `Kimlik reddedildi: ${reason}`);
                              showToast.success('❌ Kimlik reddedildi');
                              onClose();
                              window.location.reload();
                            } catch (error) {
                              showToast.error('Reddetme başarısız');
                            }
                          }
                        }}
                        className="px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-bold transition-colors flex items-center justify-center gap-2"
                      >
                        <XCircle className="w-5 h-5" />
                        KİMLİĞİ REDDET
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          {!hasIdPhotos && (
            <div className="bg-yellow-900/20 border-2 border-yellow-600 rounded-xl p-4 text-center">
              <p className="text-yellow-200 font-medium">⚠️ Bu kullanıcı henüz kimlik fotoğrafı yüklememiş</p>
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-slate-700">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 font-medium transition-colors">
              İptal
            </button>
            <button type="submit"
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
              <Save className="w-5 h-5 inline mr-2" />Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function UserManagement() {
  const [activeTab, setActiveTab] = useState<UserRole>('flowerist');
  const [users, setUsers] = useState<(Flowerist | Courier)[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'pending' | 'banned'>('all');
  const [editingUser, setEditingUser] = useState<(Flowerist | Courier) | null>(null);

  console.log('🎯 UserManagement render:', {
    activeTab,
    usersCount: users.length,
    loading,
    filterStatus,
    searchTerm
  });

  useEffect(() => {
    loadUsers();
  }, [activeTab]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.listUsers(activeTab);
      console.log(`📊 ${activeTab} kullanıcıları yüklendi:`, data.length);
      // Her kullanıcının detaylarını logla
      data.forEach(u => {
        console.log(`👤 ${u.name}:`, {
          balance: ((u as any).balance || 0).toFixed(2),
          isActive: u.isActive,
          isVerified: (u as any).isVerified,
          email: u.email,
          phone: u.phone
        });
      });
      setUsers(data as any);
      console.log('✅ Users state güncellendi, toplam:', data.length);
    } catch (error) {
      console.error('❌ Load users error:', error);
      showToast.error('Kullanıcılar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveUser = async (userId: string, data: any) => {
    try {
      console.log('💾 Kullanıcı güncelleme başlatılıyor:', userId);
      console.log('📝 Güncellenecek veri:', data);
      
      // Bakiye değişikliğini kontrol et
      const user = users.find(u => u.id === userId);
      if (!user) {
        console.error('❌ Kullanıcı bulunamadı:', userId);
        throw new Error('Kullanıcı bulunamadı');
      }
      
      const oldBalance = (user as any)?.balance || 0;
      const newBalance = data.balance || 0;
      
      console.log('💰 Bakiye kontrolü:', { 
        userId, 
        userName: user.name,
        oldBalance, 
        newBalance, 
        fark: newBalance - oldBalance 
      });
      
      // Eğer bakiye değiştiyse, önce adjustBalance ile güncelle
      if (oldBalance !== newBalance) {
        const balanceDiff = newBalance - oldBalance;
        console.log('💰 Bakiye değişikliği tespit edildi, adjustBalance çağrılıyor:', balanceDiff);
        
        await adminService.adjustBalance(userId, balanceDiff, `Admin tarafından düzenlendi: ${oldBalance.toFixed(2)} TL → ${newBalance.toFixed(2)} TL`);
        console.log('✅ adjustBalance tamamlandı');
        
        // Kullanıcıya bildirim gönder
        await adminService.sendNotification({
          userId: userId,
          title: balanceDiff > 0 ? '💰 Bakiye Eklendi' : '💸 Bakiye Düşüldü',
          message: `Hesabınıza ${Math.abs(balanceDiff).toFixed(2)} TL ${balanceDiff > 0 ? 'eklendi' : 'düşüldü'}. Yeni bakiyeniz: ${newBalance.toFixed(2)} TL`,
          type: 'info',
          priority: 'high',
        });
        console.log('✅ Bakiye değişikliği bildirimi gönderildi');
      }
      
      // Diğer bilgileri güncelle (bakiye hariç, çünkü adjustBalance zaten güncelledi)
      const { balance, ...otherData } = data;
      console.log('📝 Diğer bilgiler güncelleniyor:', otherData);
      
      if (Object.keys(otherData).length > 0) {
        await adminService.updateUser(userId, otherData);
        console.log('✅ Kullanıcı bilgileri güncellendi');
      }
      
      showToast.success('✅ Kullanıcı başarıyla güncellendi');
      setEditingUser(null);
      await loadUsers(); // Yeniden yükle
      console.log('✅ Kullanıcı listesi yenilendi');
    } catch (error) {
      console.error('❌ Kullanıcı güncelleme hatası:', error);
      showToast.error('Güncelleme başarısız: ' + (error as Error).message);
    }
  };

  const handleVerify = async (userId: string, approved: boolean) => {
    try {
      console.log(`🔍 Kimlik ${approved ? 'onaylama' : 'reddetme'} işlemi başlatılıyor:`, userId);
      
      await adminService.verifyUser(userId, approved, approved ? 'Admin tarafından onaylandı' : 'Admin tarafından reddedildi');
      
      // Kullanıcıya bildirim gönder
      const user = users.find(u => u.id === userId);
      if (user) {
        console.log('📤 Kullanıcıya bildirim gönderiliyor:', user.name);
        await adminService.sendNotification({
          userId: userId,
          title: approved ? '✅ Kimlik Onaylandı' : '❌ Kimlik Reddedildi',
          message: approved 
            ? 'Kimlik doğrulamanız başarıyla tamamlandı. Artık sipariş alabilirsiniz.'
            : 'Kimlik doğrulamanız reddedildi. Lütfen destek ekibi ile iletişime geçin.',
          type: approved ? 'success' : 'error',
          priority: 'high',
        });
        console.log('✅ Bildirim gönderildi');
      }
      
      showToast.success(approved ? '✅ Kullanıcı onaylandı ve bildirim gönderildi' : '❌ Kullanıcı reddedildi ve bildirim gönderildi');
      loadUsers();
    } catch (error) {
      console.error('❌ Kimlik doğrulama hatası:', error);
      showToast.error('İşlem başarısız: ' + (error as Error).message);
    }
  };

  const handleBan = async (userId: string) => {
    if (!confirm('Bu kullanıcıyı engellemek istediğinizden emin misiniz?')) return;
    try {
      await adminService.banUser(userId, 'Admin tarafından engellendi');
      showToast.success('Kullanıcı engellendi');
      loadUsers();
    } catch (error) {
      showToast.error('İşlem başarısız');
    }
  };

  const handleUnban = async (userId: string) => {
    try {
      await adminService.unbanUser(userId);
      showToast.success('Engel kaldırıldı');
      loadUsers();
    } catch (error) {
      showToast.error('İşlem başarısız');
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Bu kullanıcıyı kalıcı olarak silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) return;
    try {
      await adminService.deleteUser(userId);
      showToast.success('Kullanıcı silindi');
      loadUsers();
    } catch (error) {
      showToast.error('Silme başarısız');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.includes(searchTerm);
    
    // Defensive filtering - handle undefined values
    const isVerified = (user as any).isVerified === true;
    const isActive = user.isActive === true;
    
    const matchesFilter = 
      filterStatus === 'all' ||
      (filterStatus === 'active' && isActive && isVerified) ||
      (filterStatus === 'pending' && !isVerified) ||
      (filterStatus === 'banned' && !isActive);
    
    // Debug logging
    if (!matchesSearch || !matchesFilter) {
      console.log('🔍 Kullanıcı filtrelendi:', {
        name: user.name,
        matchesSearch,
        matchesFilter,
        searchTerm,
        filterStatus,
        isActive,
        isVerified,
        rawIsActive: user.isActive,
        rawIsVerified: (user as any).isVerified
      });
    }
    
    return matchesSearch && matchesFilter;
  });

  // Log filtered results
  console.log('📊 Filtreleme sonucu:', {
    totalUsers: users.length,
    filteredUsers: filteredUsers.length,
    searchTerm,
    filterStatus
  });

  console.log('🎨 Render durumu:', {
    loading,
    usersLength: users.length,
    filteredUsersLength: filteredUsers.length,
    willShowEmptyState: !loading && filteredUsers.length === 0,
    willShowUsers: !loading && filteredUsers.length > 0
  });

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-900 min-h-screen">
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl border border-slate-600 p-4 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Kullanıcı Yönetimi</h1>
            <p className="text-slate-300 mt-1 text-sm sm:text-base">Çiçekçi ve kurye yönetimi</p>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 sm:w-8 sm:h-8 text-blue-400" />
            <span className="text-xl sm:text-2xl font-bold text-white">{users.length}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setActiveTab('flowerist')}
          className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
            activeTab === 'flowerist'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
          }`}>
          Çiçekçiler
        </button>
        <button onClick={() => setActiveTab('courier')}
          className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
            activeTab === 'courier'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
          }`}>
          Kuryeler
        </button>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" placeholder="İsim, email veya telefon ile ara..."
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {['all', 'active', 'pending', 'banned'].map((status) => (
              <button key={status} onClick={() => setFilterStatus(status as any)}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                  filterStatus === status ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}>
                {status === 'all' ? 'Tümü' : status === 'active' ? 'Aktif' : 
                 status === 'pending' ? 'Bekleyen' : 'Engelli'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="py-12 text-center">
            <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Kullanıcı bulunamadı</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filteredUsers.map((user) => (
            <Card key={user.id} className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-all">
              <CardContent className="p-3 sm:p-4">
                <div className="space-y-3">
                  {/* User Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm sm:text-base font-bold text-white truncate">{user.name}</h3>
                        {activeTab === 'flowerist' && (user as Flowerist).shopName && (
                          <p className="text-xs text-slate-400 truncate">🏪 {(user as Flowerist).shopName}</p>
                        )}
                        {activeTab === 'courier' && (user as Courier).vehicleType && (
                          <p className="text-xs text-slate-400 truncate">🚗 {(user as Courier).vehicleType}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 items-end flex-shrink-0">
                      {(user as any).isVerified ? (
                        <span className="px-2 py-0.5 bg-green-900 text-green-200 rounded-full text-xs font-medium whitespace-nowrap">
                          ✓ Onaylı
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-yellow-900 text-yellow-200 rounded-full text-xs font-medium whitespace-nowrap">
                          ⏳ Bekliyor
                        </span>
                      )}
                      {user.isActive ? (
                        <span className="px-2 py-0.5 bg-blue-900 text-blue-200 rounded-full text-xs font-medium whitespace-nowrap">
                          Aktif
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-red-900 text-red-200 rounded-full text-xs font-medium whitespace-nowrap">
                          Pasif
                        </span>
                      )}
                    </div>
                  </div>

                  {/* User Info */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <Mail className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <Phone className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                      <span>{user.phone}</span>
                    </div>
                    {activeTab === 'flowerist' && (user as Flowerist).shopAddress && (
                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                        <span className="truncate">{(user as Flowerist).shopAddress}</span>
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-700">
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
                      <span className="text-xs font-medium text-slate-300">
                        {activeTab === 'courier' 
                          ? `${(user as any).totalDeliveries || 0} teslimat`
                          : `${(user as any).totalOrders || 0} sipariş`
                        }
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-xs font-bold text-green-400" title={`Firebase Bakiye: ${((user as any).balance || 0).toFixed(2)} TL`}>
                        ₺{((user as any).balance || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setEditingUser(user)}
                      className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium">
                      <Edit className="w-3.5 h-3.5" />Düzenle
                    </button>
                    {!(user as any).isVerified ? (
                      <>
                        <button onClick={() => handleVerify(user.id, true)}
                          className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium">
                          <CheckCircle className="w-3.5 h-3.5" />Onayla
                        </button>
                        <button 
                          onClick={() => {
                            setEditingUser(user);
                            setTimeout(() => {
                              const modal = document.querySelector('[data-id-photos-toggle]') as HTMLButtonElement;
                              if (modal) modal.click();
                            }, 100);
                          }}
                          className="col-span-2 flex items-center justify-center gap-1.5 px-2 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-xs font-bold shadow-lg">
                          <Eye className="w-4 h-4" />KİMLİK DOĞRULAMA - FOTOĞRAFLARI GÖR
                        </button>
                        <button 
                          onClick={async () => {
                            const reason = prompt('Kimlik reddetme sebebini girin:');
                            if (reason) {
                              await handleVerify(user.id, false);
                            }
                          }}
                          className="col-span-2 flex items-center justify-center gap-1.5 px-2 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-xs font-medium">
                          <XCircle className="w-3.5 h-3.5" />Kimliği Reddet
                        </button>
                      </>
                    ) : user.isActive ? (
                      <button onClick={() => handleBan(user.id)}
                        className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-xs font-medium">
                        <Ban className="w-3.5 h-3.5" />Engelle
                      </button>
                    ) : (
                      <button onClick={() => handleUnban(user.id)}
                        className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium">
                        <Shield className="w-3.5 h-3.5" />Aktif
                      </button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {editingUser && (
        <EditUserModal
          user={editingUser}
          role={activeTab}
          onClose={() => setEditingUser(null)}
          onSave={handleSaveUser}
        />
      )}
    </div>
  );
}
