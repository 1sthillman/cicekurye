import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminService } from '@/services/adminService';
import { compressImage } from '@/lib/compression';
import { 
  Bell, 
  Send,
  Users,
  User,
  AlertCircle,
  CheckCircle,
  Info,
  Sparkles,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { showToast } from '@/components/common/ToastProvider';

export function NotificationsManagement() {
  const [recipientType, setRecipientType] = useState<'single' | 'all' | 'role'>('single');
  const [userId, setUserId] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [role, setRole] = useState<'flowerist' | 'courier'>('flowerist');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [notificationType, setNotificationType] = useState<'info' | 'success' | 'warning' | 'error'>('info');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high'>('normal');
  const [sending, setSending] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');

  useEffect(() => {
    if (recipientType === 'single') {
      loadUsers();
    }
  }, [recipientType]);

  const loadUsers = async () => {
    try {
      const flowerists = await adminService.listUsers('flowerist');
      const couriers = await adminService.listUsers('courier');
      setUsers([...flowerists, ...couriers]);
    } catch (error) {
      console.error('Load users error:', error);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.phone.includes(userSearch) ||
    ((u as any).shopName && (u as any).shopName.toLowerCase().includes(userSearch.toLowerCase()))
  );

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showToast.error('Görsel boyutu 5MB\'dan küçük olmalıdır');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        showToast.error('Sadece görsel dosyaları yüklenebilir');
        return;
      }

      try {
        showToast.info('Görsel sıkıştırılıyor...');
        
        // Compress image
        const compressedBase64 = await compressImage(file, 1200, 1200, 0.8);
        
        setImageFile(file);
        setImagePreview(compressedBase64);
        
        showToast.success('Görsel hazır!');
      } catch (error) {
        console.error('Image compression error:', error);
        showToast.error('Görsel işlenirken hata oluştu');
      }
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setImageUrl('');
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !message) {
      showToast.error('Başlık ve mesaj gerekli');
      return;
    }

    if (recipientType === 'single' && !userId) {
      showToast.error('Kullanıcı ID gerekli');
      return;
    }

    try {
      setSending(true);

      // Use compressed image preview directly
      const imageData = imagePreview || imageUrl;

      if (recipientType === 'single') {
        console.log('📤 Tekil bildirim gönderiliyor:', { userId, title, message, type: notificationType, priority, hasImage: !!imageData });
        await adminService.sendNotification({
          userId,
          title,
          message,
          type: notificationType,
          priority,
          imageUrl: imageData,
        });
        console.log('✅ Bildirim başarıyla gönderildi');
        showToast.success('✅ Bildirim gönderildi');
      } else {
        // Toplu bildirim gönder
        console.log('📤 Toplu bildirim gönderiliyor:', { recipientType, role, title, message, hasImage: !!imageData });
        const result = await adminService.sendBulkNotification({
          recipientType: recipientType as 'all' | 'role',
          role: recipientType === 'role' ? role : undefined,
          title,
          message,
          type: notificationType,
          priority,
          imageUrl: imageData,
        });
        console.log('✅ Toplu bildirim sonucu:', result);
        showToast.success(`✅ ${result.sent} kullanıcıya bildirim gönderildi${result.failed > 0 ? `, ${result.failed} başarısız` : ''}`);
      }

      // Reset form
      setTitle('');
      setMessage('');
      setUserId('');
      removeImage();
    } catch (error) {
      console.error('❌ Bildirim gönderme hatası:', error);
      showToast.error('Bildirim gönderilemedi: ' + (error as Error).message);
    } finally {
      setSending(false);
    }
  };

  const notificationTemplates = [
    {
      title: 'Yeni Sipariş',
      message: 'Yeni bir sipariş aldınız. Lütfen kontrol edin.',
      type: 'info' as const,
    },
    {
      title: 'Ödeme Alındı',
      message: 'Ödemeniz başarıyla alındı. Teşekkür ederiz.',
      type: 'success' as const,
    },
    {
      title: 'Sipariş İptal',
      message: 'Siparişiniz iptal edildi. Detaylar için iletişime geçin.',
      type: 'warning' as const,
    },
    {
      title: 'Hesap Uyarısı',
      message: 'Hesabınızda şüpheli aktivite tespit edildi.',
      type: 'error' as const,
    },
  ];

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 min-h-screen">
      {/* Modern Header with Animation */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl p-6 shadow-2xl"
      >
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white flex items-center gap-3">
              <span className="text-4xl">📢</span>
              Bildirim Gönder
            </h1>
            <p className="text-white/90 mt-2 text-sm sm:text-base">
              Kullanıcılara anında bildirim gönderin
            </p>
          </div>
          <Bell className="w-12 h-12 sm:w-16 sm:h-16 text-white/80 animate-pulse" />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Send Notification Form */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Send className="w-5 h-5" />
                Bildirim Gönder
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSendNotification} className="space-y-4">
                {/* Notification Preview */}
                {(title || message || imagePreview) && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl border-2 border-slate-600"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-yellow-400" />
                      <span className="text-xs font-medium text-slate-300">Önizleme</span>
                    </div>
                    <div className={`p-3 rounded-lg border-2 ${
                      notificationType === 'info' ? 'bg-blue-500/10 border-blue-500/30' :
                      notificationType === 'success' ? 'bg-green-500/10 border-green-500/30' :
                      notificationType === 'warning' ? 'bg-yellow-500/10 border-yellow-500/30' :
                      'bg-red-500/10 border-red-500/30'
                    }`}>
                      <div className="text-sm font-bold text-white mb-1">
                        {title || 'Başlık buraya gelecek...'}
                      </div>
                      <div className="text-xs text-slate-300 mb-2">
                        {message || 'Mesaj buraya gelecek...'}
                      </div>
                      {imagePreview && (
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-32 object-cover rounded-lg mt-2"
                        />
                      )}
                    </div>
                  </motion.div>
                )}
                {/* Recipient Type - Modern Cards */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    📬 Kime Gönderilsin?
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => setRecipientType('single')}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        recipientType === 'single'
                          ? 'bg-gradient-to-br from-blue-600 to-blue-700 border-blue-400 text-white shadow-lg shadow-blue-500/50'
                          : 'bg-slate-700/50 border-slate-600 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <User className="w-6 h-6 mx-auto mb-2" />
                      <div className="text-xs font-medium">Tek Kişi</div>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => setRecipientType('role')}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        recipientType === 'role'
                          ? 'bg-gradient-to-br from-purple-600 to-purple-700 border-purple-400 text-white shadow-lg shadow-purple-500/50'
                          : 'bg-slate-700/50 border-slate-600 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <Users className="w-6 h-6 mx-auto mb-2" />
                      <div className="text-xs font-medium">Rol Bazlı</div>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => setRecipientType('all')}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        recipientType === 'all'
                          ? 'bg-gradient-to-br from-pink-600 to-pink-700 border-pink-400 text-white shadow-lg shadow-pink-500/50'
                          : 'bg-slate-700/50 border-slate-600 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <Sparkles className="w-6 h-6 mx-auto mb-2" />
                      <div className="text-xs font-medium">Herkese</div>
                    </motion.button>
                  </div>
                </div>

                {/* User Selection (if single) */}
                {recipientType === 'single' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Kullanıcı Seç
                    </label>
                    
                    {/* Kullanıcı Arama */}
                    <input
                      type="text"
                      placeholder="Kullanıcı ara (isim, email, telefon, dükkan adı)..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 mb-3"
                    />

                    {/* Kullanıcı Listesi */}
                    <div className="space-y-2 max-h-60 overflow-y-auto border border-slate-600 rounded-lg p-2 bg-slate-700">
                      {filteredUsers.length === 0 ? (
                        <p className="text-slate-400 text-sm text-center py-4">
                          {userSearch ? 'Kullanıcı bulunamadı' : 'Kullanıcı yükleniyor...'}
                        </p>
                      ) : (
                        filteredUsers.map((user) => (
                          <div
                            key={user.id}
                            onClick={() => {
                              setUserId(user.id);
                              setUserSearch(user.name);
                            }}
                            className={`p-3 rounded-lg cursor-pointer transition-all ${
                              userId === user.id
                                ? 'bg-blue-600 border-2 border-blue-400'
                                : 'bg-slate-600 border-2 border-slate-500 hover:border-slate-400'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-white font-semibold">{user.name}</p>
                                <p className="text-xs text-slate-300">{user.email}</p>
                                {(user as any).shopName && (
                                  <p className="text-xs text-slate-400">🏪 {(user as any).shopName}</p>
                                )}
                              </div>
                              <div className="text-right">
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  user.role === 'flowerist' 
                                    ? 'bg-pink-900 text-pink-200' 
                                    : 'bg-blue-900 text-blue-200'
                                }`}>
                                  {user.role === 'flowerist' ? '🌸 Çiçekçi' : '🚗 Kurye'}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Seçili Kullanıcı ID */}
                    {userId && (
                      <div className="mt-2 p-2 bg-blue-900/20 border border-blue-700 rounded-lg">
                        <p className="text-xs text-blue-300">
                          Seçili Kullanıcı ID: <span className="font-mono">{userId}</span>
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Role (if role) */}
                {recipientType === 'role' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Rol Seçin
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as any)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="flowerist">Çiçekçiler</option>
                      <option value="courier">Kuryeler</option>
                    </select>
                  </div>
                )}

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Başlık
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Bildirim başlığı"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Mesaj
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Bildirim mesajı"
                    rows={4}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    🖼️ Görsel (Opsiyonel)
                  </label>
                  
                  {!imagePreview ? (
                    <label className="block w-full p-6 border-2 border-dashed border-slate-600 rounded-xl hover:border-blue-500 transition-colors cursor-pointer bg-slate-700/30">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                      />
                      <div className="text-center">
                        <ImageIcon className="w-12 h-12 mx-auto mb-3 text-slate-400" />
                        <p className="text-sm text-slate-300 font-medium mb-1">
                          Görsel Yükle
                        </p>
                        <p className="text-xs text-slate-500">
                          PNG, JPG, GIF (Max 5MB)
                        </p>
                      </div>
                    </label>
                  ) : (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-xl border-2 border-slate-600"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-2 right-2 p-2 bg-red-600 hover:bg-red-700 rounded-full text-white transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Type and Priority */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Tür
                    </label>
                    <select
                      value={notificationType}
                      onChange={(e) => setNotificationType(e.target.value as any)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="info">Bilgi</option>
                      <option value="success">Başarı</option>
                      <option value="warning">Uyarı</option>
                      <option value="error">Hata</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Öncelik
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="low">Düşük</option>
                      <option value="normal">Normal</option>
                      <option value="high">Yüksek</option>
                    </select>
                  </div>
                </div>

                {/* Submit Button - Modern Gradient */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={sending}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-xl font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
                >
                  {sending ? (
                    <>
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                      <span>Gönderiliyor...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-6 h-6" />
                      <span>Bildirimi Gönder 🚀</span>
                    </>
                  )}
                </motion.button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Templates */}
        <div>
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-base">Hızlı Şablonlar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {notificationTemplates.map((template, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setTitle(template.title);
                    setMessage(template.message);
                    setNotificationType(template.type);
                  }}
                  className="w-full p-3 bg-slate-700 hover:bg-slate-600 rounded-lg text-left transition-colors"
                >
                  <div className="flex items-start gap-2">
                    {template.type === 'info' && <Info className="w-4 h-4 text-blue-400 mt-0.5" />}
                    {template.type === 'success' && <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />}
                    {template.type === 'warning' && <AlertCircle className="w-4 h-4 text-yellow-400 mt-0.5" />}
                    {template.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 mt-0.5" />}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">{template.title}</div>
                      <div className="text-xs text-slate-400 line-clamp-2 mt-1">{template.message}</div>
                    </div>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="bg-blue-900/30 border-blue-700 mt-4">
            <CardContent className="p-4">
              <div className="flex items-start gap-2">
                <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-blue-200">
                  <p className="font-medium mb-1">Bildirim Sistemi</p>
                  <p className="text-xs text-blue-300">
                    Bildirimler Firebase Cloud Messaging (FCM) üzerinden gönderilir ve kullanıcıların cihazlarına anında iletilir.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
