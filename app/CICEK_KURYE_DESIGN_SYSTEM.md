# 🌸 ÇiçekKurye - Modern Tasarım Sistemi

## 🎨 Renk Paleti (Çiçekçilik Temalı)

### Ana Renkler
- **Çiçek Yeşili (Primary):** `#2d5a27` → `#4a7c43` (gradient)
- **Gül Pembesi (Accent):** `#FF6B9D` → `#FF8FB3` (gradient)
- **Lale Kırmızısı:** `#E63946` → `#F77F00` (gradient)
- **Papatya Sarısı:** `#FFD60A` → `#FFC300` (gradient)
- **Lavanta Moru:** `#9D4EDD` → `#C77DFF` (gradient)

### Nötr Renkler
- **Beyaz:** `#FFFFFF`
- **Açık Krem:** `#FFF8F0`
- **Soft Gri:** `#F5F5F5`
- **Orta Gri:** `#9E9E9E`
- **Koyu Gri:** `#424242`

### Durum Renkleri
- **Başarı (Yeşil):** `#4CAF50`
- **Uyarı (Turuncu):** `#FF9800`
- **Hata (Kırmızı):** `#F44336`
- **Bilgi (Mavi):** `#2196F3`

## 🌺 Çiçek Animasyonları

### 1. Petal Fall (Taç Yaprak Düşüşü)
```tsx
// Başarılı işlemlerde taç yaprakları düşsün
<PetalFall color="pink" count={20} />
```

### 2. Bloom Effect (Çiçek Açılması)
```tsx
// Kartlar açılırken çiçek açılma efekti
<motion.div
  initial={{ scale: 0, rotate: -180 }}
  animate={{ scale: 1, rotate: 0 }}
  transition={{ type: "spring", duration: 0.8 }}
>
```

### 3. Flower Burst (Çiçek Patlaması)
```tsx
// Sipariş tamamlandığında
<FlowerBurst colors={["#FF6B9D", "#FFD60A", "#9D4EDD"]} />
```

### 4. Vine Growth (Sarmaşık Büyümesi)
```tsx
// Progress bar için
<VineProgress value={75} color="green" />
```

## 📱 Sayfa Tasarımları

### ÇİÇEKÇİ DASHBOARD

#### Header
```
┌─────────────────────────────────────┐
│ 🌸 Hoş Geldiniz, [İsim]            │
│ 🏪 [Dükkan Adı]                     │
│ ⭐ 4.8 | 📦 127 Sipariş             │
└─────────────────────────────────────┘
```

#### İstatistik Kartları (2x2 Grid)
```
┌──────────────┬──────────────┐
│ 🌹 Bugünkü   │ 💰 Aylık     │
│ Siparişler   │ Kurye Gideri │
│    12        │  ₺2,450      │
└──────────────┴──────────────┘
┌──────────────┬──────────────┐
│ ⏳ Bekleyen  │ ✅ Teslim    │
│ Siparişler   │ Edilenler    │
│     3        │     9        │
└──────────────┴──────────────┘
```

#### Hızlı İşlemler (3 Kart)
```
┌─────────┬─────────┬─────────┐
│ 🌺 Yeni │ 🚚 Takip│ 📊 Rapor│
│ Sipariş │         │         │
└─────────┴─────────┴─────────┘
```

#### Son Siparişler
```
┌─────────────────────────────────────┐
│ 🌹 Kırmızı Gül Buketi              │
│ #CK-1234567890                      │
│ 📍 Kadıköy → Beşiktaş              │
│ 🕐 2 saat önce                      │
│ [Bekliyor] [Detay →]               │
└─────────────────────────────────────┘
```

### KURYE DASHBOARD

#### Header
```
┌─────────────────────────────────────┐
│ 🚴 [Kurye Adı]                      │
│ 🏍️ Motosiklet | 34 ABC 123         │
│ ⭐ 4.9 | 🎯 %98 Başarı             │
└─────────────────────────────────────┘
```

#### Kazanç Kartı (Büyük)
```
┌─────────────────────────────────────┐
│ 💰 Bugünkü Kazancınız               │
│                                     │
│        ₺ 487.50                     │
│                                     │
│ 📦 8 Teslimat | ⏱️ 6.5 saat        │
└─────────────────────────────────────┘
```

#### Aktif Siparişler
```
┌─────────────────────────────────────┐
│ 🌸 Çiçek Teslimatı                  │
│ #CK-1234567890                      │
│ 📍 5.2 km | ⏱️ 15 dk               │
│ 💰 ₺45.00                           │
│ [Haritada Gör] [Teslim Et]         │
└─────────────────────────────────────┘
```

## 🎭 Animasyon Detayları

### Sayfa Geçişleri
```tsx
// Slide + Fade
<motion.div
  initial={{ opacity: 0, x: 20 }}
  animate={{ opacity: 1, x: 0 }}
  exit={{ opacity: 0, x: -20 }}
  transition={{ duration: 0.3 }}
>
```

### Kart Hover
```tsx
<motion.div
  whileHover={{ 
    scale: 1.02, 
    boxShadow: "0 10px 30px rgba(45, 90, 39, 0.15)" 
  }}
  whileTap={{ scale: 0.98 }}
>
```

### Buton Animasyonları
```tsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  className="bg-gradient-to-r from-[#2d5a27] to-[#4a7c43]"
>
```

### Yükleme Animasyonu
```tsx
// Çiçek açılma animasyonu
<FlowerSpinner size={40} color="#2d5a27" />
```

## 🌼 Özel Komponentler

### 1. FlowerCard
```tsx
<FlowerCard
  icon={<Rose />}
  title="Kırmızı Gül Buketi"
  subtitle="11 Adet"
  price="₺450"
  gradient="from-rose-400 to-pink-500"
/>
```

### 2. PetalButton
```tsx
<PetalButton
  onClick={handleClick}
  color="pink"
  size="lg"
>
  Sipariş Oluştur
</PetalButton>
```

### 3. BloomProgress
```tsx
<BloomProgress
  value={75}
  stages={["Hazırlanıyor", "Yolda", "Teslim Edildi"]}
  currentStage={1}
/>
```

### 4. GardenStats
```tsx
<GardenStats
  stats={[
    { icon: "🌹", label: "Güller", value: 45 },
    { icon: "🌷", label: "Laleler", value: 32 },
    { icon: "🌺", label: "Orkideler", value: 18 }
  ]}
/>
```

## 🎨 Gradient Kombinasyonları

### Çiçekçi Teması
```css
/* Gül Gradyanı */
.rose-gradient {
  background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 100%);
}

/* Yeşil Yaprak Gradyanı */
.leaf-gradient {
  background: linear-gradient(135deg, #2d5a27 0%, #4a7c43 100%);
}

/* Bahar Gradyanı */
.spring-gradient {
  background: linear-gradient(135deg, #FFD60A 0%, #FF6B9D 50%, #9D4EDD 100%);
}

/* Gün Batımı Gradyanı */
.sunset-gradient {
  background: linear-gradient(135deg, #FF6B9D 0%, #F77F00 100%);
}
```

## 📐 Layout Sistemi

### Grid System
```tsx
// 2x2 Stats Grid
<div className="grid grid-cols-2 gap-4">
  <StatCard />
  <StatCard />
  <StatCard />
  <StatCard />
</div>

// 3 Column Quick Actions
<div className="grid grid-cols-3 gap-3">
  <QuickAction />
  <QuickAction />
  <QuickAction />
</div>
```

### Spacing
- **xs:** 4px
- **sm:** 8px
- **md:** 16px
- **lg:** 24px
- **xl:** 32px
- **2xl:** 48px

### Border Radius
- **sm:** 8px
- **md:** 12px
- **lg:** 16px
- **xl:** 20px
- **2xl:** 24px
- **full:** 9999px

## 🎯 Mikro-İnteraksiyonlar

### 1. Sipariş Oluşturma
```
Buton Tıklama → Çiçek Açılma → Form Slide In → 
Taç Yaprak Düşüşü → Başarı Mesajı
```

### 2. Teslimat Tamamlama
```
Teslim Butonu → Konfetti Patlaması → 
Çiçek Burst → Kazanç Artışı Animasyonu
```

### 3. Bildirim
```
Yeni Sipariş → Çan Sallanma → 
Badge Bounce → Kart Slide In
```

## 🌟 Özel Efektler

### Glassmorphism
```css
.glass-card {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}
```

### Neumorphism
```css
.neuro-card {
  background: #f5f5f5;
  box-shadow: 
    8px 8px 16px rgba(0, 0, 0, 0.1),
    -8px -8px 16px rgba(255, 255, 255, 0.9);
}
```

### Glow Effect
```css
.glow-button {
  box-shadow: 0 0 20px rgba(45, 90, 39, 0.5);
  animation: pulse-glow 2s infinite;
}
```

## 📱 Responsive Breakpoints

- **Mobile:** < 640px
- **Tablet:** 640px - 1024px
- **Desktop:** > 1024px

## ♿ Accessibility

- WCAG 2.1 AA uyumlu
- Keyboard navigation
- Screen reader friendly
- High contrast mode
- Focus indicators

## 🚀 Performance

- Lazy loading
- Image optimization
- Code splitting
- Memoization
- Virtual scrolling

---

**Hedef:** Kullanıcılar uygulamayı açtığında kendilerini bir çiçek bahçesinde hissetmeli! 🌸🌺🌼
