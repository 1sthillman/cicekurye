import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Settings, 
  DollarSign,
  CreditCard,
  Bell,
  Shield,
  Database,
  MapPin,
  Clock,
  Users,
  Package,
  Save,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface SystemSettings {
  commission: {
    courierRate: number;
    floweristRate: number;
    minOrderAmount: number;
    maxOrderAmount: number;
  };
  payment: {
    iyzicoApiKey: string;
    iyzicoSecretKey: string;
    autoPayoutEnabled: boolean;
    autoPayoutThreshold: number;
    payoutPeriod: 'daily' | 'weekly' | 'monthly';
  };
  notification: {
    pushEnabled: boolean;
    emailEnabled: boolean;
    smsEnabled: boolean;
    fcmServerKey: string;
  };
  security: {
    twoFactorEnabled: boolean;
    sessionTimeout: number;
    maxLoginAttempts: number;
    requireEmailVerification: boolean;
    requirePhoneVerification: boolean;
  };
  firebase: {
    optimizationEnabled: boolean;
    dailyReadLimit: number;
    dailyWriteLimit: number;
    cacheDuration: number;
  };
  delivery: {
    maxDeliveryRadius: number;
    estimatedDeliveryTime: number;
    allowScheduledDelivery: boolean;
    requireSignature: boolean;
  };
  order: {
    autoAcceptTimeout: number;
    bidTimeout: number;
    minBidAmount: number;
    maxBidsPerOrder: number;
  };
}

const defaultSettings: SystemSettings = {
  commission: {
    courierRate: 20,
    floweristRate: 20,
    minOrderAmount: 50,
    maxOrderAmount: 5000,
  },
  payment: {
    iyzicoApiKey: '',
    iyzicoSecretKey: '',
    autoPayoutEnabled: true,
    autoPayoutThreshold: 100,
    payoutPeriod: 'weekly',
  },
  notification: {
    pushEnabled: true,
    emailEnabled: true,
    smsEnabled: false,
    fcmServerKey: '',
  },
  security: {
    twoFactorEnabled: false,
    sessionTimeout: 60,
    maxLoginAttempts: 5,
    requireEmailVerification: true,
    requirePhoneVerification: false,
  },
  firebase: {
    optimizationEnabled: true,
    dailyReadLimit: 50000,
    dailyWriteLimit: 20000,
    cacheDuration: 30,
  },
  delivery: {
    maxDeliveryRadius: 50,
    estimatedDeliveryTime: 60,
    allowScheduledDelivery: true,
    requireSignature: false,
  },
  order: {
    autoAcceptTimeout: 30,
    bidTimeout: 15,
    minBidAmount: 10,
    maxBidsPerOrder: 10,
  },
};

export function SettingsManagement() {
  const [activeTab, setActiveTab] = useState('commission');
  const [settings, setSettings] = useState<SystemSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      if (!db) {
        setSettings(defaultSettings);
        return;
      }

      const settingsDoc = await getDoc(doc(db, 'system', 'settings'));
      if (settingsDoc.exists()) {
        setSettings({ ...defaultSettings, ...settingsDoc.data() } as SystemSettings);
      } else {
        setSettings(defaultSettings);
      }
    } catch (error) {
      console.error('Load settings error:', error);
      toast.error('Ayarlar yüklenemedi');
      setSettings(defaultSettings);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      if (!db) {
        toast.error('Firebase bağlantısı yok');
        return;
      }

      await setDoc(doc(db, 'system', 'settings'), settings);
      toast.success('Ayarlar başarıyla kaydedildi');
    } catch (error) {
      console.error('Save settings error:', error);
      toast.error('Ayarlar kaydedilemedi');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (category: keyof SystemSettings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value,
      },
    }));
  };

  const tabs = [
    { id: 'commission', label: 'Komisyon', icon: DollarSign },
    { id: 'payment', label: 'Ödeme', icon: CreditCard },
    { id: 'order', label: 'Sipariş', icon: Package },
    { id: 'delivery', label: 'Teslimat', icon: MapPin },
    { id: 'notification', label: 'Bildirim', icon: Bell },
    { id: 'security', label: 'Güvenlik', icon: Shield },
    { id: 'firebase', label: 'Firebase', icon: Database },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Ayarlar yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-800 bg-clip-text text-transparent">
              Sistem Ayarları
            </h1>
            <p className="text-slate-500 mt-1">Platform konfigürasyonu ve ayarları</p>
          </div>
          <Settings className="w-12 h-12 text-blue-600" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Commission Settings */}
      {activeTab === 'commission' && (
        <Card className="bg-white border-slate-200">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-blue-600" />
              Komisyon Ayarları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Kurye Komisyon Oranı (%)
                </label>
                <input
                  type="number"
                  value={settings.commission.courierRate}
                  onChange={(e) => updateSetting('commission', 'courierRate', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Teklif tutarından kesilen oran</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Çiçekçi Komisyon Oranı (%)
                </label>
                <input
                  type="number"
                  value={settings.commission.floweristRate}
                  onChange={(e) => updateSetting('commission', 'floweristRate', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Teklif tutarına eklenen oran</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Minimum Sipariş Tutarı (₺)
                </label>
                <input
                  type="number"
                  value={settings.commission.minOrderAmount}
                  onChange={(e) => updateSetting('commission', 'minOrderAmount', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Maksimum Sipariş Tutarı (₺)
                </label>
                <input
                  type="number"
                  value={settings.commission.maxOrderAmount}
                  onChange={(e) => updateSetting('commission', 'maxOrderAmount', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>
            
            {/* Commission Preview */}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">Örnek Hesaplama</h4>
              <div className="space-y-1 text-sm text-blue-800">
                <p>Kurye Teklifi: 100₺</p>
                <p>Kurye Komisyonu: {settings.commission.courierRate}₺ (-%{settings.commission.courierRate})</p>
                <p>Kurye Kazancı: {100 - settings.commission.courierRate}₺</p>
                <p className="pt-2 border-t border-blue-200">Çiçekçi Ödemesi: {100 + settings.commission.floweristRate}₺ (+%{settings.commission.floweristRate})</p>
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </CardContent>
        </Card>
      )}

      {/* Payment Settings */}
      {activeTab === 'payment' && (
        <Card className="bg-white border-slate-200">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-600" />
              Ödeme Ayarları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  iyzico API Key
                </label>
                <input
                  type="password"
                  value={settings.payment.iyzicoApiKey}
                  onChange={(e) => updateSetting('payment', 'iyzicoApiKey', e.target.value)}
                  placeholder="sandbox-xxxxx"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  iyzico Secret Key
                </label>
                <input
                  type="password"
                  value={settings.payment.iyzicoSecretKey}
                  onChange={(e) => updateSetting('payment', 'iyzicoSecretKey', e.target.value)}
                  placeholder="sandbox-xxxxx"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <input
                  type="checkbox"
                  id="autoPayoutEnabled"
                  checked={settings.payment.autoPayoutEnabled}
                  onChange={(e) => updateSetting('payment', 'autoPayoutEnabled', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
                <label htmlFor="autoPayoutEnabled" className="text-sm font-medium text-slate-700">
                  Otomatik ödeme aktif
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Otomatik Ödeme Eşiği (₺)
                  </label>
                  <input
                    type="number"
                    value={settings.payment.autoPayoutThreshold}
                    onChange={(e) => updateSetting('payment', 'autoPayoutThreshold', Number(e.target.value))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Ödeme Periyodu
                  </label>
                  <select
                    value={settings.payment.payoutPeriod}
                    onChange={(e) => updateSetting('payment', 'payoutPeriod', e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  >
                    <option value="daily">Günlük</option>
                    <option value="weekly">Haftalık</option>
                    <option value="monthly">Aylık</option>
                  </select>
                </div>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </CardContent>
        </Card>
      )}

      {/* Order Settings */}
      {activeTab === 'order' && (
        <Card className="bg-white border-slate-200">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-600" />
              Sipariş Ayarları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Otomatik Kabul Zaman Aşımı (dakika)
                </label>
                <input
                  type="number"
                  value={settings.order.autoAcceptTimeout}
                  onChange={(e) => updateSetting('order', 'autoAcceptTimeout', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Çiçekçi kabul etmezse otomatik kabul</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Teklif Zaman Aşımı (dakika)
                </label>
                <input
                  type="number"
                  value={settings.order.bidTimeout}
                  onChange={(e) => updateSetting('order', 'bidTimeout', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Kuryeler için teklif süresi</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Minimum Teklif Tutarı (₺)
                </label>
                <input
                  type="number"
                  value={settings.order.minBidAmount}
                  onChange={(e) => updateSetting('order', 'minBidAmount', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Maksimum Teklif Sayısı
                </label>
                <input
                  type="number"
                  value={settings.order.maxBidsPerOrder}
                  onChange={(e) => updateSetting('order', 'maxBidsPerOrder', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Sipariş başına maksimum teklif</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </CardContent>
        </Card>
      )}

      {/* Delivery Settings */}
      {activeTab === 'delivery' && (
        <Card className="bg-white border-slate-200">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              Teslimat Ayarları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Maksimum Teslimat Yarıçapı (km)
                </label>
                <input
                  type="number"
                  value={settings.delivery.maxDeliveryRadius}
                  onChange={(e) => updateSetting('delivery', 'maxDeliveryRadius', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tahmini Teslimat Süresi (dakika)
                </label>
                <input
                  type="number"
                  value={settings.delivery.estimatedDeliveryTime}
                  onChange={(e) => updateSetting('delivery', 'estimatedDeliveryTime', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                <input
                  type="checkbox"
                  id="allowScheduledDelivery"
                  checked={settings.delivery.allowScheduledDelivery}
                  onChange={(e) => updateSetting('delivery', 'allowScheduledDelivery', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
                <label htmlFor="allowScheduledDelivery" className="text-sm font-medium text-slate-700">
                  Zamanlanmış teslimat izni
                </label>
              </div>
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                <input
                  type="checkbox"
                  id="requireSignature"
                  checked={settings.delivery.requireSignature}
                  onChange={(e) => updateSetting('delivery', 'requireSignature', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
                <label htmlFor="requireSignature" className="text-sm font-medium text-slate-700">
                  İmza zorunluluğu
                </label>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </CardContent>
        </Card>
      )}

      {/* Notification Settings */}
      {activeTab === 'notification' && (
        <Card className="bg-white border-slate-200">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-blue-600" />
              Bildirim Ayarları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <div className="font-medium text-slate-900">Push Notifications</div>
                  <div className="text-sm text-slate-600">FCM ile push bildirimler</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notification.pushEnabled}
                  onChange={(e) => updateSetting('notification', 'pushEnabled', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <div className="font-medium text-slate-900">Email Bildirimleri</div>
                  <div className="text-sm text-slate-600">SMTP ile email gönderimi</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notification.emailEnabled}
                  onChange={(e) => updateSetting('notification', 'emailEnabled', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <div className="font-medium text-slate-900">SMS Bildirimleri</div>
                  <div className="text-sm text-slate-600">SMS servisi entegrasyonu</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notification.smsEnabled}
                  onChange={(e) => updateSetting('notification', 'smsEnabled', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  FCM Server Key
                </label>
                <input
                  type="password"
                  value={settings.notification.fcmServerKey}
                  onChange={(e) => updateSetting('notification', 'fcmServerKey', e.target.value)}
                  placeholder="Firebase Cloud Messaging Server Key"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </CardContent>
        </Card>
      )}

      {/* Security Settings */}
      {activeTab === 'security' && (
        <Card className="bg-white border-slate-200">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Güvenlik Ayarları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <div className="font-medium text-slate-900">İki Faktörlü Doğrulama</div>
                  <div className="text-sm text-slate-600">Admin girişi için 2FA</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.security.twoFactorEnabled}
                  onChange={(e) => updateSetting('security', 'twoFactorEnabled', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <div className="font-medium text-slate-900">Email Doğrulama Zorunlu</div>
                  <div className="text-sm text-slate-600">Yeni kullanıcılar için</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.security.requireEmailVerification}
                  onChange={(e) => updateSetting('security', 'requireEmailVerification', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <div className="font-medium text-slate-900">Telefon Doğrulama Zorunlu</div>
                  <div className="text-sm text-slate-600">Yeni kullanıcılar için</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.security.requirePhoneVerification}
                  onChange={(e) => updateSetting('security', 'requirePhoneVerification', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Oturum Zaman Aşımı (dakika)
                  </label>
                  <input
                    type="number"
                    value={settings.security.sessionTimeout}
                    onChange={(e) => updateSetting('security', 'sessionTimeout', Number(e.target.value))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Maksimum Giriş Denemesi
                  </label>
                  <input
                    type="number"
                    value={settings.security.maxLoginAttempts}
                    onChange={(e) => updateSetting('security', 'maxLoginAttempts', Number(e.target.value))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </CardContent>
        </Card>
      )}

      {/* Firebase Settings */}
      {activeTab === 'firebase' && (
        <Card className="bg-white border-slate-200">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-600" />
              Firebase Ayarları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <div className="font-medium text-slate-900">Optimizasyon Aktif</div>
                  <div className="text-sm text-slate-600">Okuma/yazma optimizasyonu</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.firebase.optimizationEnabled}
                  onChange={(e) => updateSetting('firebase', 'optimizationEnabled', e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-600"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Günlük Okuma Limiti
                  </label>
                  <input
                    type="number"
                    value={settings.firebase.dailyReadLimit}
                    onChange={(e) => updateSetting('firebase', 'dailyReadLimit', Number(e.target.value))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Günlük Yazma Limiti
                  </label>
                  <input
                    type="number"
                    value={settings.firebase.dailyWriteLimit}
                    onChange={(e) => updateSetting('firebase', 'dailyWriteLimit', Number(e.target.value))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Cache Süresi (dakika)
                </label>
                <input
                  type="number"
                  value={settings.firebase.cacheDuration}
                  onChange={(e) => updateSetting('firebase', 'cacheDuration', Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Verilerin cache'de kalma süresi</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
