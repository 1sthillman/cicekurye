# Envanter Sistemi Dokümantasyonu

## Genel Bakış

Envanter sistemi, çiçekçilerin ürünlerini yönetmelerine, taslak olarak kaydetmelerine ve zamanlanmış yayınlamalar yapmalarına olanak tanıyan kapsamlı bir ürün yönetim modülüdür.

---

## Temel Özellikler

### 1. Ürün Yönetimi

#### Ürün Ekleme
- **Ürün Adı**: Zorunlu alan, ürünün adını belirtir (örn: "Kırmızı Gül Buketi")
- **Açıklama**: Opsiyonel, ürün hakkında detaylı bilgi (örn: "11 adet kırmızı gül")
- **Ürün Görseli**: 
  - Dosyadan yükleme (maksimum 5MB)
  - URL ile ekleme
  - Otomatik görsel sıkıştırma (800KB'a kadar)
  - Önizleme özelliği
  - Görsel silme/değiştirme

#### Ürün Durumları
1. **Taslak (Draft)**
   - Henüz yayınlanmamış ürünler
   - Zamanlanmış yayın için tarih ve saat seçimi
   - Yayın tarihi gelene kadar görünmez
   
2. **Yayında (Published)**
   - Aktif olarak görünen ürünler
   - Hemen yayınlanır
   - Müşterilere görünür

### 2. Ürün Listeleme ve Filtreleme

#### İstatistikler
- **Toplam**: Tüm ürün sayısı
- **Yayında**: Aktif ürün sayısı (yeşil renk)
- **Taslak**: Bekleyen ürün sayısı (turuncu renk)

#### Filtreleme Seçenekleri
- **Tümü**: Tüm ürünleri gösterir
- **Yayında**: Sadece yayındaki ürünleri gösterir
- **Taslak**: Sadece taslak ürünleri gösterir

#### Arama
- Ürün adına göre arama
- Açıklamaya göre arama
- Gerçek zamanlı filtreleme

### 3. Ürün Kartları

Her ürün kartında şunlar bulunur:

#### Görsel Bilgiler
- Ürün görseli (varsa)
- Ürün adı
- Ürün açıklaması
- Durum rozeti (Yayında/Taslak)

#### Taslak Ürünler İçin Ek Bilgiler
- Yayın tarihi (gün/ay/yıl formatında)
- Yayın saati
- Turuncu arka planlı bilgi kutusu

#### Aksiyon Butonları
1. **Yayınla** (sadece taslak ürünler için)
   - Ürünü anında yayına alır
   - Zamanlanmış yayını iptal eder
   - Yeşil renk, göz ikonu

2. **Düzenle**
   - Ürün bilgilerini günceller
   - Modal açar
   - Kalem ikonu

3. **Sil**
   - Ürünü kalıcı olarak siler
   - Onay gerektirmez (dikkatli kullanılmalı)
   - Kırmızı renk, çöp kutusu ikonu

---

## Yeni Ürün Ekleme Süreci

### Adım 1: Modal Açma
- "Yeni Ürün" butonuna tıklayın
- Modal ekranın ortasında açılır
- Arka plan bulanıklaşır ve kilitlenir

### Adım 2: Ürün Bilgilerini Girme

#### Zorunlu Alanlar
- **Ürün Adı**: Boş bırakılamaz

#### Opsiyonel Alanlar
- **Açıklama**: Ürün detayları
- **Ürün Görseli**: Görsel ekleme

#### Görsel Yükleme Seçenekleri

**Dosyadan Yükleme:**
1. "Dosyadan Yükle" butonuna tıklayın
2. Bilgisayarınızdan görsel seçin
3. Otomatik sıkıştırma başlar
4. Önizleme gösterilir
5. Sıkıştırma oranı bildirilir (örn: 2.5 MB → 750 KB)

**URL ile Ekleme:**
1. "veya URL girin" alanına görsel URL'sini yapıştırın
2. Önizleme otomatik gösterilir
3. Geçersiz URL'ler için hata görseli gösterilir

**Görsel Silme:**
- Önizleme üzerindeki kırmızı X butonuna tıklayın

### Adım 3: Durum Seçimi

#### Taslak Seçimi
1. "Taslak" butonuna tıklayın (turuncu renk)
2. Yayın tarihi ve saati alanları görünür
3. Varsayılan: Bugünün tarihi, 10:00 saati
4. İstediğiniz tarihi ve saati seçin

#### Yayınla Seçimi
1. "Yayınla" butonuna tıklayın (yeşil renk)
2. Ürün hemen yayına alınır
3. Tarih/saat alanları gizlenir

### Adım 4: Kaydetme
- "Kaydet" butonuna tıklayın
- Başarı mesajı gösterilir (çiçek animasyonu)
- Modal otomatik kapanır
- Ürün listeye eklenir

---

## Ürün Düzenleme

### Düzenleme Süreci
1. Ürün kartındaki "Düzenle" butonuna tıklayın
2. Modal açılır, mevcut bilgiler dolu gelir
3. İstediğiniz alanları değiştirin
4. "Güncelle" butonuna tıklayın
5. Değişiklikler kaydedilir

### Düzenlenebilir Alanlar
- Ürün adı
- Açıklama
- Görsel (değiştirme/silme/ekleme)
- Durum (Taslak ↔ Yayında)
- Yayın tarihi ve saati (taslak ise)

---

## Ürün Silme

### Silme İşlemi
1. Ürün kartındaki kırmızı "Sil" butonuna tıklayın
2. Ürün anında silinir
3. Başarı mesajı gösterilir
4. Ürün listeden kaldırılır

⚠️ **Uyarı**: Silme işlemi geri alınamaz!

---

## Zamanlanmış Yayın Sistemi

### Nasıl Çalışır?

1. **Taslak Oluşturma**
   - Ürünü "Taslak" olarak kaydedin
   - Yayın tarihi ve saati belirleyin

2. **Bekleyen Durumu**
   - Ürün taslak olarak listelenir
   - Turuncu rozet gösterilir
   - Yayın tarihi kartın üzerinde görünür

3. **Otomatik Yayınlanma**
   - Belirlenen tarih/saat geldiğinde
   - Sistem otomatik olarak ürünü yayına alır
   - Durum "Yayında"ya değişir

4. **Manuel Yayınlama**
   - Beklemek istemezseniz
   - "Yayınla" butonuna tıklayın
   - Ürün anında yayına alınır

---

## Görsel Sıkıştırma Sistemi

### Teknik Detaylar

**Sıkıştırma Parametreleri:**
- Maksimum boyut: 800 KB
- Maksimum genişlik/yükseklik: 1200px
- Format: JPEG
- Kalite: %80
- Web Worker kullanımı: Aktif

**Avantajlar:**
- Hızlı yükleme süreleri
- Düşük bant genişliği kullanımı
- Firebase Storage maliyetlerini azaltır
- Kullanıcı deneyimini iyileştirir

**Sıkıştırma Süreci:**
1. Kullanıcı görseli seçer
2. Otomatik sıkıştırma başlar
3. "Yükleniyor..." mesajı gösterilir
4. Sıkıştırma tamamlanır
5. Önizleme gösterilir
6. Sıkıştırma oranı bildirilir

---

## Firebase Entegrasyonu

### Veri Yapısı

```javascript
{
  id: "auto-generated-id",
  name: "Kırmızı Gül Buketi",
  description: "11 adet kırmızı gül",
  image: "base64-string-or-url",
  status: "draft" | "published",
  publishDate: Timestamp | undefined,
  publishTime: "10:00" | undefined,
  floweristId: "user-id",
  createdAt: Timestamp
}
```

### Firestore İşlemleri

**Ürün Ekleme:**
```javascript
await createDocument('products', productData);
```

**Ürün Güncelleme:**
```javascript
await updateDocument('products', productId, productData);
```

**Ürün Silme:**
```javascript
await deleteDocument('products', productId);
```

**Ürün Listeleme:**
```javascript
await queryDocuments(
  'products',
  [{ field: 'floweristId', operator: '==', value: userId }],
  'createdAt',
  'desc'
);
```

---

## Kullanıcı Arayüzü Özellikleri

### Responsive Tasarım
- Mobil uyumlu
- Tablet uyumlu
- Masaüstü uyumlu
- Grid layout (1/2/3 sütun)

### Animasyonlar
- Modal açılma/kapanma animasyonu
- Ürün kartı hover efektleri
- Başarı mesajı animasyonları (çiçek patlaması)
- Smooth scroll

### Renk Kodları
- **Taslak**: Turuncu (#f59e0b)
- **Yayında**: Yeşil (#10b981)
- **Birincil**: Koyu yeşil (#2d5a27)
- **Tehlike**: Kırmızı (#ef4444)

### İkonlar
- Paket ikonu: Envanter
- Artı ikonu: Yeni ürün
- Arama ikonu: Arama
- Göz ikonu: Yayında/Yayınla
- Göz kapalı ikonu: Taslak
- Takvim ikonu: Tarih
- Saat ikonu: Zaman
- Kalem ikonu: Düzenle
- Çöp kutusu ikonu: Sil
- Görsel ikonu: Görsel yükleme
- X ikonu: Kapat/Sil

---

## Hata Yönetimi

### Yaygın Hatalar ve Çözümleri

**1. "Ürün adı zorunludur"**
- Çözüm: Ürün adı alanını doldurun

**2. "Kullanıcı bilgisi bulunamadı"**
- Çözüm: Oturumu kapatıp tekrar giriş yapın

**3. "Firebase bağlantısı yok"**
- Çözüm: İnternet bağlantınızı kontrol edin

**4. "Görsel yüklenemedi"**
- Çözüm: Geçerli bir görsel dosyası seçin (JPG, PNG)

**5. "Ürün kaydedilemedi"**
- Çözüm: İnternet bağlantınızı kontrol edin ve tekrar deneyin

---

## Performans Optimizasyonları

### Görsel Optimizasyonu
- Otomatik sıkıştırma
- Lazy loading
- Base64 encoding
- Önbellek kullanımı

### Veri Optimizasyonu
- Sadece kullanıcının ürünleri yüklenir
- Sayfalama (gelecekte eklenebilir)
- Gerçek zamanlı güncellemeler
- Minimum veri transferi

### UI Optimizasyonları
- Framer Motion animasyonları
- Debounced arama
- Optimistic UI updates
- Skeleton loading (gelecekte eklenebilir)

---

## Güvenlik

### Veri Güvenliği
- Sadece ürün sahibi düzenleyebilir
- Sadece ürün sahibi silebilir
- Firebase Security Rules ile korunur
- Kullanıcı kimlik doğrulaması gereklidir

### Görsel Güvenliği
- Maksimum dosya boyutu kontrolü
- Dosya tipi kontrolü
- XSS koruması
- Güvenli base64 encoding

---

## Gelecek Geliştirmeler

### Planlanan Özellikler
1. **Toplu İşlemler**
   - Çoklu ürün seçimi
   - Toplu silme
   - Toplu durum değiştirme

2. **Kategoriler**
   - Ürün kategorileri
   - Kategori filtreleme
   - Kategori bazlı raporlama

3. **Fiyatlandırma**
   - Ürün fiyatı ekleme
   - Fiyat geçmişi
   - İndirim yönetimi

4. **Stok Takibi**
   - Stok miktarı
   - Stok uyarıları
   - Otomatik stok güncelleme

5. **Raporlama**
   - Ürün performans raporları
   - Satış istatistikleri
   - Trend analizi

6. **Gelişmiş Arama**
   - Kategori bazlı arama
   - Fiyat aralığı filtreleme
   - Tarih aralığı filtreleme

7. **Çoklu Görsel**
   - Ürün başına birden fazla görsel
   - Görsel galerisi
   - Ana görsel seçimi

---

## Sık Sorulan Sorular

**S: Taslak ürünler müşterilere görünür mü?**
C: Hayır, sadece "Yayında" durumundaki ürünler müşterilere görünür.

**S: Zamanlanmış yayın nasıl iptal edilir?**
C: Ürünü düzenleyip "Yayınla" butonuna tıklayın veya silin.

**S: Görsel yüklemek zorunlu mu?**
C: Hayır, görsel opsiyoneldir. Görselsiz ürün ekleyebilirsiniz.

**S: Maksimum kaç ürün eklenebilir?**
C: Şu anda limit yok, ancak performans için 1000 ürün önerilir.

**S: Silinen ürünler geri getirilebilir mi?**
C: Hayır, silme işlemi kalıcıdır. Dikkatli olun!

**S: Ürün sıralaması nasıl değiştirilir?**
C: Şu anda ürünler oluşturulma tarihine göre sıralanır (en yeni üstte).

---

## Teknik Bilgiler

### Kullanılan Teknolojiler
- **React**: UI framework
- **TypeScript**: Tip güvenliği
- **Framer Motion**: Animasyonlar
- **Tailwind CSS**: Styling
- **Firebase Firestore**: Veritabanı
- **browser-image-compression**: Görsel sıkıştırma
- **Lucide React**: İkonlar

### Dosya Yapısı
```
app/src/components/flowerist/
└── Inventory.tsx (Ana component - 650+ satır)
```

### State Yönetimi
- Local state (useState)
- useEffect hooks
- Zustand store (auth)
- Firebase real-time updates

---

## Sonuç

Envanter sistemi, çiçekçilerin ürünlerini kolayca yönetmelerini sağlayan, kullanıcı dostu ve güçlü bir araçtır. Zamanlanmış yayın, görsel optimizasyonu ve Firebase entegrasyonu ile modern bir ürün yönetim deneyimi sunar.
