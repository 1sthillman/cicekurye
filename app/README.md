# 🌸 ÇiçekKurye - Modern Çiçek Teslimat Platformu

Çiçekçiler ve kuryeler için tasarlanmış, modern ve profesyonel bir teslimat yönetim sistemi.

![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![React](https://img.shields.io/badge/React-19-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)
![Firebase](https://img.shields.io/badge/Firebase-12.9-orange.svg)

## ✨ Özellikler

### 🌺 Çiçekçi Paneli
- Sipariş oluşturma ve yönetimi
- Görsel yükleme (otomatik 5MB sıkıştırma)
- Gerçek zamanlı teslimat takibi
- Konum belirleme (Google Maps)
- Ödeme ve kazanç takibi
- İstatistikler ve raporlar

### 🚴 Kurye Paneli
- Müsait siparişler listesi
- Teslimat kabul etme
- Google Maps yol tarifi
- Online/Offline durum
- Kazanç takibi
- Performans istatistikleri

### 🎯 Genel Özellikler
- Firebase Authentication
- Gerçek zamanlı veri senkronizasyonu
- Responsive tasarım
- Modern animasyonlar
- Toast bildirimleri
- Mesajlaşma sistemi
- Bildirim merkezi

## 🚀 Hızlı Başlangıç

### Gereksinimler
- Node.js 20+
- Firebase hesabı
- Google Maps API anahtarı (opsiyonel)

### Kurulum

```bash
# Bağımlılıkları yükle
npm install

# .env dosyasını oluştur
cp .env.example .env

# Firebase bilgilerini .env dosyasına ekle
# Detaylı kurulum için SETUP.md dosyasına bakın

# Geliştirme sunucusunu başlat
npm run dev
```

## 📚 Dokümantasyon

Detaylı kurulum ve yapılandırma için [SETUP.md](./SETUP.md) dosyasına bakın.

## 🛠️ Teknolojiler

- **Frontend**: React 19 + TypeScript
- **Build**: Vite 7
- **Styling**: Tailwind CSS 3.4
- **UI**: Radix UI + shadcn/ui
- **Animations**: Framer Motion
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Maps**: Google Maps JavaScript API
- **Image**: browser-image-compression
- **Notifications**: react-hot-toast

## 📱 Ekran Görüntüleri

### Giriş Ekranı
Modern ve kullanıcı dostu giriş/kayıt ekranı

### Çiçekçi Dashboard
Sipariş yönetimi ve istatistikler

### Kurye Dashboard
Teslimat takibi ve kazanç gösterimi

### Yeni Sipariş
Görsel yükleme ve detaylı sipariş oluşturma

## 🔐 Güvenlik

- Firebase Authentication ile güvenli giriş
- Firestore güvenlik kuralları
- Storage güvenlik kuralları
- Environment variables ile API anahtarı yönetimi

## 🎨 Tasarım

- Modern ve profesyonel arayüz
- Çiçek temalı animasyonlar
- Kurye temalı geçişler
- Mobil uyumlu responsive tasarım
- Smooth animasyonlar (Framer Motion)

## 📝 Lisans

Bu proje özel bir projedir.

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! Lütfen önce bir issue açın.

## 📧 İletişim

Sorularınız için: support@cicekkurye.com

---

**Not**: Production kullanımı için Firebase güvenlik kurallarını ve API anahtarlarını güvenli bir şekilde yapılandırın.
