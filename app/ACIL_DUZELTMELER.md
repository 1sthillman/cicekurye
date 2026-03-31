# ACİL DÜZELTİLMESİ GEREKEN SORUNLAR

## ✅ TAMAMLANDI
1. Verification helper oluşturuldu (`app/src/utils/verificationHelper.ts`)

## 🔴 KRİTİK - HEMEN YAPILMALI

### 1. KİMLİK DOĞRULAMA KONTROLÜ
**Dosyalar:**
- `app/src/components/flowerist/Orders.tsx` - Yeni sipariş butonu
- `app/src/components/courier/Dashboard.tsx` - Çevrimiçi toggle
- `app/src/components/courier/AvailableOrders.tsx` - Teklif verme
- `app/src/components/deliveries/MyDeliveries.tsx` - Sipariş kabul

**Yapılacak:**
```typescript
import { checkUserVerification, showVerificationWarning } from '@/utils/verificationHelper';

// Butona tıklandığında:
const verification = checkUserVerification(user);
if (!verification.isVerified) {
  showVerificationWarning(verification, () => setActiveTab('profile'));
  return;
}
```

### 2. PROFİL KİMLİK DOĞRULAMA SAYFASI
**Dosya:** `app/src/components/profile/ProfilePage.tsx`

**Sorunlar:**
- Renkler soluk, yazılar okunmuyor
- Konum doğrulama yok
- Kaydetme çalışmıyor

**Yapılacak:**
- Kimlik doğrulama sekmesini yeniden tasarla (girişteki gibi)
- Konum ekleme ekle
- Firebase kaydetme fonksiyonunu düzelt

### 3. AYARLAR KAYDETME
**Dosya:** `app/src/components/profile/ProfilePage.tsx`

**Sorun:**
- "Konumumu Al" çalışıyor
- "Kaydet" çalışmıyor
- Ayarlar Firebase'e kaydedilmiyor

**Yapılacak:**
```typescript
const handleSaveLocation = async () => {
  if (!location) return;
  
  setIsSavingLocation(true);
  try {
    const { default: userService } = await import('@/services/userService');
    
    if (userRole === 'flowerist') {
      await userService.updateUser(user!.id, {
        shopLat: location.lat,
        shopLng: location.lng,
        shopAddress: location.address
      });
    } else {
      await userService.updateUser(user!.id, {
        currentLat: location.lat,
        currentLng: location.lng
      });
    }
    
    showToast.success('Konum kaydedildi');
  } catch (error) {
    showToast.error('Konum kaydedilemedi');
  } finally {
    setIsSavingLocation(false);
  }
};
```

### 4. ENVANTER FOTOĞRAF SORUNU
**Dosya:** `app/src/components/flowerist/Inventory.tsx`

**Sorun:**
- "Ürün kaydedilemedi" hatası
- Fotoğraf sıkıştırma çalışmıyor

**Yapılacak:**
- Fotoğraf sıkıştırma kontrolü
- Base64 boyut limiti (max 1MB)
- Hata mesajlarını detaylandır

### 5. MOBİL KAYDET BUTONU GÖRÜNMÜYOR
**Dosyalar:**
- `app/src/components/orders/NewOrderModal.tsx`
- `app/src/components/flowerist/Inventory.tsx`

**Sorun:**
- Modal yüksekliği fazla
- Kaydet butonu ekranın altında kalıyor
- Scroll çalışmıyor

**Yapılacak:**
```tsx
<div className="max-h-[80vh] overflow-y-auto">
  {/* Form içeriği */}
</div>
<div className="sticky bottom-0 bg-white dark:bg-slate-800 p-4 border-t">
  <Button>Kaydet</Button>
</div>
```

### 6. YAYIN SAATİ SORUNU
**Dosya:** `app/src/services/orderService.ts`

**Sorun:**
- Yayın saati kontrolü yok
- Sipariş hemen yayınlanıyor

**Yapılacak:**
- `publishAt` alanı ekle
- Cron job veya scheduled function
- Veya frontend'de kontrol

## 📊 MOCK VERİ DURUMU

**Kontrol Edildi:**
- ✅ Store temiz (mock yok)
- ❓ Dashboard bileşenleri kontrol edilmeli
- ❓ Bildirimler kontrol edilmeli
- ❓ Mesajlar kontrol edilmeli

## 🎯 ÖNCELİK SIRASI

1. **EN KRİTİK:** Kimlik doğrulama kontrolü (güvenlik)
2. **ÇOK ÖNEMLİ:** Profil kimlik doğrulama sayfası (kullanılabilirlik)
3. **ÖNEMLİ:** Ayarlar kaydetme (fonksiyonellik)
4. **ÖNEMLİ:** Mobil kaydet butonu (UX)
5. **ORTA:** Envanter fotoğraf (hata düzeltme)
6. **ORTA:** Yayın saati (özellik)
7. **DÜŞÜK:** Mock veri temizleme (temizlik)

## 💡 ÖNERİ

Bu sorunları çözmek 2-3 saat sürer. Hangisini önce yapmamı istersiniz?

A) Kimlik doğrulama kontrolü (15 dk)
B) Profil sayfası düzeltme (30 dk)
C) Ayarlar kaydetme (15 dk)
D) Hepsini sırayla (2-3 saat)
