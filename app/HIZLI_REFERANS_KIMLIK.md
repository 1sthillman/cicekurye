# 🚀 HIZLI REFERANS - KİMLİK DOĞRULAMA

## ⚡ HIZLI BAŞLANGIÇ

### 1. Bileşeni İçe Aktar
```typescript
import { IDCardScanner } from '@/components/auth/IDCardScanner';
```

### 2. Kullan
```typescript
<IDCardScanner
  side="front"
  value={idCardFile}
  onCapture={(file) => setIdCardFile(file)}
  error={error}
  expectedTcNo="12345678901"
/>
```

## 📋 PROPS

| Prop | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| `side` | `'front' \| 'back'` | ✅ | Kimlik kartı yüzü |
| `value` | `File \| null` | ✅ | Yüklenen dosya |
| `onCapture` | `(file: File) => void` | ✅ | Dosya yakalandığında |
| `error` | `string` | ❌ | Hata mesajı |
| `expectedTcNo` | `string` | ❌ | Doğrulama için TC No |

## 🎯 KULLANIM SENARYOLARI

### Senaryo 1: Basit Kullanım
```typescript
const [idFront, setIdFront] = useState<File | null>(null);

<IDCardScanner
  side="front"
  value={idFront}
  onCapture={setIdFront}
/>
```

### Senaryo 2: TC No Doğrulama
```typescript
const [idFront, setIdFront] = useState<File | null>(null);
const [tcNo, setTcNo] = useState('');

<IDCardScanner
  side="front"
  value={idFront}
  onCapture={setIdFront}
  expectedTcNo={tcNo}  // TC No eşleşmesi kontrol edilir
/>
```

### Senaryo 3: Hata Yönetimi
```typescript
const [idFront, setIdFront] = useState<File | null>(null);
const [error, setError] = useState('');

<IDCardScanner
  side="front"
  value={idFront}
  onCapture={(file) => {
    setIdFront(file);
    setError('');
  }}
  error={error}
/>
```

## 🔧 SERVİS KULLANIMI

### Manuel Doğrulama
```typescript
import { IDCardValidationService } from '@/services/idCardValidationService';

// Kimlik kartı doğrula
const result = await IDCardValidationService.validateIDCard(
  file,
  'front',
  '12345678901'
);

if (result.isValid) {
  console.log('TC No:', result.tcNo);
  console.log('İsim:', result.name);
  console.log('Güven:', result.confidence);
} else {
  console.log('Hatalar:', result.errors);
}
```

### Sahte Kimlik Tespiti
```typescript
const fakeCheck = await IDCardValidationService.detectFakeID(file);

if (fakeCheck.isFake) {
  console.log('Sahte kimlik!', fakeCheck.reasons);
}
```

### TC Kimlik No Doğrulama
```typescript
const isValid = IDCardValidationService.validateTCNoAlgorithm('12345678901');
```

## 📊 DOĞRULAMA SONUÇLARI

### Başarılı Sonuç
```typescript
{
  isValid: true,
  tcNo: "12345678901",
  name: "AHMET YILMAZ",
  errors: [],
  confidence: 95
}
```

### Başarısız Sonuç
```typescript
{
  isValid: false,
  errors: [
    "TC Kimlik No bulunamadı",
    "Görsel çözünürlüğü düşük"
  ],
  confidence: 30
}
```

## 🎨 ÖZELLEŞTIRME

### Stil Değiştirme
```typescript
// IDCardScanner bileşeni Tailwind CSS kullanır
// className prop'u ile özelleştirilebilir
```

### Mesaj Özelleştirme
```typescript
// showToast fonksiyonunu özelleştir
import { showToast } from '@/components/common/ToastProvider';

showToast.success('Başarılı!', 'Kimlik kartı doğrulandı');
showToast.error('Hata!', 'Kimlik kartı okunamadı');
```

## ⚙️ AYARLAR

### OCR Ayarları
```typescript
// idCardValidationService.ts içinde
const result = await Tesseract.recognize(file, 'tur', {
  logger: (m) => console.log(m),  // İlerleme takibi
  // Diğer ayarlar...
});
```

### Görsel Kalite Limitleri
```typescript
// Minimum çözünürlük
const MIN_WIDTH = 800;
const MIN_HEIGHT = 500;

// Maksimum çözünürlük
const MAX_WIDTH = 4000;
const MAX_HEIGHT = 4000;

// Aspect ratio
const MIN_RATIO = 1.4;
const MAX_RATIO = 1.8;
```

## 🐛 HATA KODLARI

| Kod | Mesaj | Çözüm |
|-----|-------|-------|
| `E001` | Dosya çok büyük | Max 5MB |
| `E002` | Geçersiz dosya tipi | Sadece resim |
| `E003` | Görsel çözünürlüğü düşük | Min 800x500 |
| `E004` | Kimlik kartı algılanamadı | Net fotoğraf |
| `E005` | TC Kimlik No bulunamadı | OCR hatası |
| `E006` | TC Kimlik No eşleşmiyor | Yanlış TC No |
| `E007` | Sahte kimlik tespit edildi | Gerçek kimlik |

## 📱 MOBİL KULLANIM

### Kamera Erişimi
```typescript
// Arka kamera öncelikli
const stream = await navigator.mediaDevices.getUserMedia({
  video: {
    facingMode: 'environment',  // Arka kamera
    width: { ideal: 1920 },
    height: { ideal: 1080 }
  }
});
```

### Dosya Seçimi
```typescript
<input
  type="file"
  accept="image/*"
  capture="environment"  // Mobilde kamerayı aç
/>
```

## 🔒 GÜVENLİK İPUÇLARI

### 1. HTTPS Kullan
```
❌ http://localhost:3000
✅ https://localhost:3000
```

### 2. Veri Şifreleme
```typescript
// Firebase'e kaydetmeden önce şifrele
const encrypted = encryptData(idCardData);
await saveToFirebase(encrypted);
```

### 3. KVKK Uyumu
```typescript
// Kullanıcı onayı al
const consent = await getUserConsent();
if (consent) {
  await processIDCard();
}
```

## 📈 PERFORMANS İPUÇLARI

### 1. Lazy Loading
```typescript
const IDCardScanner = lazy(() => import('@/components/auth/IDCardScanner'));
```

### 2. Cache Kullan
```typescript
// Tesseract.js dil dosyalarını cache'le
// Tarayıcı otomatik cache'ler
```

### 3. Görsel Optimizasyonu
```typescript
// Büyük görselleri küçült
const resized = await resizeImage(file, 1920, 1080);
```

## 🧪 TEST

### Unit Test
```typescript
describe('IDCardValidationService', () => {
  it('should validate TC No', () => {
    const isValid = IDCardValidationService.validateTCNoAlgorithm('12345678901');
    expect(isValid).toBe(true);
  });
});
```

### Integration Test
```typescript
it('should scan ID card', async () => {
  const file = new File(['...'], 'id.jpg', { type: 'image/jpeg' });
  const result = await IDCardValidationService.validateIDCard(file, 'front');
  expect(result.isValid).toBe(true);
});
```

## 📞 YARDIM

### Sık Sorulan Sorular

**S: Kamera açılmıyor?**
A: HTTPS kullanın ve tarayıcı izinlerini kontrol edin.

**S: OCR çalışmıyor?**
A: İlk kullanımda dil dosyaları indirilir, bekleyin.

**S: TC No bulunamıyor?**
A: Daha net fotoğraf çekin, iyi aydınlatma kullanın.

**S: Sahte kimlik uyarısı?**
A: Gerçek kimlik kartı kullanın, fotokopi olmaz.

### Destek
- Email: destek@cicekkurye.com
- Dokümantasyon: [KIMLIK_DOGRULAMA_SISTEMI.md](./KIMLIK_DOGRULAMA_SISTEMI.md)

---

**Son Güncelleme**: ${new Date().toLocaleDateString('tr-TR')}
**Versiyon**: 2.0.0
