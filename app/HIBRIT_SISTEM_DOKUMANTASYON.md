# 🎯 Hibrit Veri Sistemi Dokümantasyonu

## 📊 Mimari Genel Bakış

### Neden Hibrit Sistem?

Firebase ücretsiz limitler:
- **Firestore Okuma:** 50,000/gün
- **Firestore Yazma:** 20,000/gün
- **Depolama:** 1GB

Bir çiçek kurye uygulamasında:
- Günlük 100 sipariş = ~10,000 okuma (raporlar için)
- Aylık raporlar = ~300,000 okuma (limit aşımı!)
- Geçmiş veriler = Gereksiz Firebase kullanımı

**Çözüm:** Hibrit sistem!

---

## 🏗️ Sistem Mimarisi

### Firebase (Real-time, Kritik)
```
✅ Authentication (her zaman)
✅ Aktif siparişler (son 7 gün)
✅ Aktif teklifler
✅ Anlık bildirimler (son 100)
✅ Aktif mesajlar (son 30 gün)
```

### IndexedDB (Offline, Raporlar)
```
✅ Tüm geçmiş siparişler
✅ İstatistikler ve raporlar
✅ Ödeme geçmişi
✅ Envanter geçmişi
✅ Cache verileri
✅ Kullanıcı tercihleri
```

---

## 📈 Veri Akışı

### 1. Yeni Sipariş Oluşturma
```
Kullanıcı → Firebase (write) → IndexedDB (sync)
```
- Firebase'e yazılır (real-time için)
- IndexedDB'ye kopyalanır (offline için)
- **Maliyet:** 1 write

### 2. Sipariş Listesi Görüntüleme
```
Kullanıcı → IndexedDB (read) → UI
         ↓
    Firebase (background sync)
```
- IndexedDB'den hızlıca gösterilir
- Arka planda Firebase'den sync edilir
- **Maliyet:** 0 read (cache'den)

### 3. Raporlar ve İstatistikler
```
Kullanıcı → IndexedDB (query) → UI
```
- Tamamen IndexedDB'den hesaplanır
- Firebase'e hiç sorgu gitmez
- **Maliyet:** 0 read

### 4. Real-time Güncellemeler
```
Firebase (onSnapshot) → IndexedDB (update) → UI
```
- Sadece aktif siparişler için
- IndexedDB otomatik güncellenir
- **Maliyet:** Minimal reads

---

## 💾 Veri Saklama Stratejisi

### Firebase'de Tutulanlar (7 gün)
```typescript
{
  orders: {
    status: ['pending', 'assigned', 'picked_up', 'in_transit'],
    createdAt: > (now - 7 days)
  },
  bids: {
    status: ['pending'],
    createdAt: > (now - 7 days)
  },
  notifications: {
    isRead: false,
    createdAt: > (now - 7 days)
  }
}
```

### IndexedDB'de Tutulanlar (90 gün)
```typescript
{
  orders: ALL, // Tüm siparişler
  bids: ALL,
  products: ALL,
  notifications: ALL,
  messages: ALL,
  stats: ALL, // Hesaplanmış istatistikler
  cache: ALL // Geçici veriler
}
```

### Otomatik Temizleme
- **Firebase:** 30 günden eski completed orders silinir
- **IndexedDB:** 90 günden eski veriler silinir
- **Cache:** 1 saat sonra expire olur

---

## 🔧 Kullanım Örnekleri

### 1. Sipariş Listesi Alma
```typescript
import { getOrders } from '@/services/hybridDataService';

// IndexedDB'den hızlıca al
const orders = await getOrders(userId, 'flowerist', {
  includeOld: true, // Eski siparişleri de dahil et
  status: 'delivered', // Sadece teslim edilenler
  limit: 100 // İlk 100
});
```

### 2. İstatistikler Hesaplama
```typescript
import { getOrderStats } from '@/services/hybridDataService';

// Tamamen IndexedDB'den, Firebase'e sorgu yok
const stats = await getOrderStats(userId, 'flowerist');
// {
//   total: 156,
//   pending: 5,
//   completed: 145,
//   revenue: 12500,
//   todayCount: 8,
//   weekCount: 45,
//   monthCount: 156
// }
```

### 3. Günlük Gelir Raporu
```typescript
import { getDailyRevenueReport } from '@/services/hybridDataService';

// Son 30 günün raporu, IndexedDB'den
const report = await getDailyRevenueReport(userId, 'courier', 30);
// [
//   { date: '2024-01-01', revenue: 450, count: 12 },
//   { date: '2024-01-02', revenue: 380, count: 10 },
//   ...
// ]
```

### 4. Real-time Güncellemeler
```typescript
import { subscribeToActiveOrders } from '@/services/hybridDataService';

// Sadece aktif siparişler için real-time
const unsubscribe = subscribeToActiveOrders(
  userId,
  'flowerist',
  (orders) => {
    console.log('Active orders updated:', orders);
  }
);
```

---

## 📊 Optimizasyon Özellikleri

### 1. Otomatik Limit Kontrolü
```typescript
import { canUseFirebase } from '@/services/firebaseOptimizationService';

if (canUseFirebase('read')) {
  // Firebase'den oku
} else {
  // IndexedDB'den oku (limit aşıldı)
}
```

### 2. Kullanım İstatistikleri
```typescript
import { getUsageStats } from '@/services/firebaseOptimizationService';

const stats = getUsageStats();
// {
//   reads: 12500,
//   writes: 450,
//   readPercentage: 25%, // 50k limitin %25'i
//   writePercentage: 2.25%, // 20k limitin %2.25'i
//   canRead: true,
//   canWrite: true
// }
```

### 3. Maliyet Tahmini
```typescript
import { estimateMonthlyCost } from '@/services/firebaseOptimizationService';

const cost = estimateMonthlyCost();
// {
//   reads: $0.00, // Limit içinde
//   writes: $0.00, // Limit içinde
//   storage: $0.00, // 1GB altında
//   total: $0.00 // Tamamen ücretsiz!
// }
```

### 4. Optimizasyon Önerileri
```typescript
import { getOptimizationRecommendations } from '@/services/firebaseOptimizationService';

const recommendations = getOptimizationRecommendations();
// [
//   "Read kullanımı yüksek. Daha fazla cache kullanın.",
//   "IndexedDB'den daha fazla veri okuyun."
// ]
```

---

## 🎯 Performans Metrikleri

### Okuma Hızı
- **Firebase:** ~200ms (network)
- **IndexedDB:** ~5ms (local)
- **Cache:** ~1ms (memory)

### Veri Boyutu
- **Firebase:** 1GB limit
- **IndexedDB:** ~50MB (tarayıcıya göre değişir)
- **Toplam:** Yeterli!

### Maliyet Tasarrufu
```
Geleneksel (Sadece Firebase):
- Günlük 100 sipariş
- Her sipariş 10 kez görüntülenir
- Aylık raporlar: 30 gün × 100 sipariş = 3000 okuma
- Toplam: ~33,000 okuma/gün
- Limit aşımı: ✗ (50k limit)

Hibrit Sistem:
- Günlük 100 sipariş
- İlk okuma Firebase'den: 100 okuma
- Sonraki okumalar IndexedDB'den: 0 okuma
- Raporlar IndexedDB'den: 0 okuma
- Toplam: ~100 okuma/gün
- Limit içinde: ✓ (50k limit)
- Tasarruf: %99.7!
```

---

## 🔄 Senkronizasyon Stratejisi

### İlk Yükleme
```
1. IndexedDB'den hızlıca göster
2. Firebase'den son verileri al
3. IndexedDB'yi güncelle
4. UI'ı güncelle
```

### Arka Plan Sync
```
1. Her 5 dakikada bir
2. Sadece değişen veriler
3. Batch işlemler
4. Kullanıcı fark etmez
```

### Offline Mod
```
1. IndexedDB'den çalış
2. Değişiklikleri queue'ya al
3. Online olunca sync et
4. Conflict resolution
```

---

## 🛠️ Bakım ve Temizleme

### Otomatik Temizleme (Günlük)
```typescript
// Her gün otomatik çalışır
- Firebase: 30 günden eski completed orders silinir
- IndexedDB: 90 günden eski veriler silinir
- Cache: Expire olanlar silinir
```

### Manuel Temizleme
```typescript
import { clearAllLocalData } from '@/services/hybridDataService';

// Tüm local verileri temizle
await clearAllLocalData();
```

### Depolama Kullanımı
```typescript
import { getStorageUsage } from '@/services/hybridDataService';

const usage = await getStorageUsage();
// {
//   used: 15728640, // 15MB
//   quota: 52428800, // 50MB
//   percentage: 30 // %30 dolu
// }
```

---

## 📱 Mobil Optimizasyonlar

### Düşük Bant Genişliği
- IndexedDB öncelikli
- Lazy loading
- Pagination
- Image compression (base64)

### Düşük Depolama
- Otomatik temizleme
- Eski verileri sil
- Cache boyutu limiti

### Pil Tasarrufu
- Background sync azaltılmış
- Batch işlemler
- Gereksiz güncellemeler yok

---

## 🎉 Sonuç

### Avantajlar
✅ %99.7 Firebase okuma tasarrufu
✅ Tamamen ücretsiz (limitler içinde)
✅ Çok daha hızlı (5ms vs 200ms)
✅ Offline çalışma
✅ Sınırsız rapor ve istatistik
✅ Otomatik optimizasyon

### Dezavantajlar
❌ Biraz daha karmaşık kod
❌ IndexedDB yönetimi gerekli
❌ Tarayıcı depolama limiti

### Öneriler
- Raporlar için her zaman IndexedDB kullan
- Real-time için Firebase kullan
- Cache'i agresif kullan
- Düzenli temizlik yap

---

## 📚 API Referansı

### Hybrid Data Service
```typescript
// Initialize
initHybridSystem(): Promise<void>

// Sync
syncOrders(userId, userRole): Promise<void>
syncNotifications(userId): Promise<void>

// Get Data
getOrders(userId, userRole, options): Promise<Order[]>
getOrderStats(userId, userRole): Promise<Stats>
getDailyRevenueReport(userId, userRole, days): Promise<Report[]>
getNotifications(userId): Promise<Notification[]>

// Subscribe
subscribeToActiveOrders(userId, userRole, callback): () => void

// Maintenance
clearAllLocalData(): Promise<void>
getStorageUsage(): Promise<Usage>
```

### Optimization Service
```typescript
// Check
canUseFirebase(operation): boolean

// Track
trackRead(count): void
trackWrite(count): void
trackDelete(count): void

// Stats
getUsageStats(): UsageStats
estimateMonthlyCost(): Cost
getOptimizationRecommendations(): string[]

// Init
initOptimizationService(): void
```

---

**Hibrit sistem tamamen hazır ve optimize edilmiş! 🚀**
