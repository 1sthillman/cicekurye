# 🎨 Modern Tasarım Planı - Sedat Dağlı Tarzı

## Renk Paleti
- **Primary:** Turuncu (#FF6B35, #FF8C42)
- **Secondary:** Yeşil (#2d5a27, #4CAF50)
- **Accent:** Mor (#9C27B0)
- **Background:** Beyaz (#FFFFFF), Açık Gri (#F5F5F5)
- **Text:** Koyu Gri (#212121), Orta Gri (#757575)

## Tasarım Prensipleri

### 1. Header
- Kullanıcı adı ve ID (örn: "TR 34HTH042")
- QR kod ve telefon butonları
- İstatistikler (bölge içi/genel sıralama)

### 2. Quick Actions (3 Kart)
- Bilgi Merkezi (turuncu)
- Duyurular (kırmızı badge ile)
- Taleplerim (turuncu)

### 3. Ana Menü Listesi
- İkonlu liste itemları
- Sağda ok işareti
- "Yeni" badge'leri
- Kategorize edilmiş (kullanıcı, fırsatlar, operasyonel, diğer)

### 4. Bottom Navigation
- 5 tab: Ana Sayfa, Siparişler, Harita, Kazanç, Menü
- Aktif tab turuncu
- Badge sayıları

### 5. Sipariş Listesi
- Büyük sipariş kartları
- Sipariş numarası ve tarih
- Çoklu sipariş göstergesi
- Turuncu başlıklar

### 6. Kazanç Sayfası
- Tablar: Kazançlar, Borçlar, Ödemeler
- Toplam kazanç kartı (yeşil)
- Açılış/Mesafe detayları
- İstatistik kartları (2x2 grid)
- Faaliyet süresi
- Sipariş başı ortalama mesafe

### 7. Harita
- Tam ekran harita
- Konum pinleri
- 3D toggle
- Hamburger menü
- Konum butonu

## Komponentler

### StatCard
```tsx
<StatCard
  icon={TrendingUp}
  label="Toplam Kazanç"
  value="₺1727.07"
  subtext="Açılış: ₺1309.50, Mesafe: ₺387.57"
  color="green"
/>
```

### QuickActionCard
```tsx
<QuickActionCard
  icon={Bell}
  label="Duyurular"
  badge={1}
  color="orange"
/>
```

### OrderCard
```tsx
<OrderCard
  orderNumber="10979773239"
  type="Yemek Siparişi"
  date="19.02.2024 19:47"
  multipleOrders={2}
  icon={<FastFood />}
/>
```

### MenuListItem
```tsx
<MenuListItem
  icon={User}
  label="Kullanıcı Bilgilerim"
  badge="Yeni"
  onClick={() => {}}
/>
```

## Animasyonlar
- Fade in on mount
- Slide up for cards
- Bounce for badges
- Smooth transitions

## Responsive
- Mobile-first
- Tablet optimized
- Desktop grid layout

## İkonlar
- Lucide React
- Consistent sizing (20px, 24px)
- Colored backgrounds

## Typography
- Başlıklar: Bold, 18-24px
- Alt başlıklar: Medium, 14-16px
- Body: Regular, 14px
- Küçük text: 12px

## Spacing
- Padding: 16px, 20px, 24px
- Gap: 12px, 16px
- Border radius: 12px, 16px, 20px

## Shadows
- Card: shadow-sm
- Hover: shadow-md
- Active: shadow-lg
