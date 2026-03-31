# 🚀 ADMİN PANELİ - HIZLI BAŞLANGIÇ

## ⚡ 30 SANİYEDE BAŞLA

### 1. Giriş Yap
```
URL: http://localhost:5173
Email: st@gmail.com
Password: tiespist786593*
```

### 2. Admin Paneline Hoş Geldin!
Dashboard otomatik açılacak.

---

## 📋 HIZLI REFERANS

### Kullanıcı İşlemleri
| İşlem | Nasıl Yapılır |
|-------|---------------|
| **Kullanıcı Sil** | Kullanıcılar → Sil butonu → Onayla |
| **Kullanıcı Engelle** | Kullanıcılar → Engelle butonu → Onayla |
| **Kullanıcı Onayla** | Kullanıcılar → Onayla butonu |
| **Kullanıcı Ara** | Kullanıcılar → Arama kutusuna yaz |

### Sipariş İşlemleri
| İşlem | Nasıl Yapılır |
|-------|---------------|
| **Sipariş İptal** | Siparişler → İptal butonu → Sebep yaz → Onayla |
| **Durum Güncelle** | Siparişler → Durum butonu → Yeni durum seç |
| **Sipariş Ara** | Siparişler → Arama kutusuna sipariş no yaz |

### Finansal İşlemler
| İşlem | Nasıl Yapılır |
|-------|---------------|
| **Bakiye Ekle** | Finansal → Düzenle → Pozitif tutar gir → Sebep yaz → Kaydet |
| **Bakiye Çıkar** | Finansal → Düzenle → Negatif tutar gir → Sebep yaz → Kaydet |
| **Bakiye Gör** | Finansal → Kullanıcı listesinde görünür |

---

## 🎯 EN ÇOK KULLANILAN İŞLEMLER

### 1. Yeni Kullanıcı Onaylama
```
1. Sol menü → Kullanıcılar
2. Filtre → Tümü
3. Sarı "Beklemede" badge'li kullanıcıyı bul
4. "Onayla" butonuna tıkla
5. ✅ Kullanıcı onaylandı!
```

### 2. Sipariş İptali
```
1. Sol menü → Siparişler
2. İptal edilecek siparişi bul
3. "İptal" butonuna tıkla
4. İptal sebebini yaz
5. Onayla
6. ✅ Sipariş iptal edildi!
```

### 3. Bakiye Düzenleme
```
1. Sol menü → Finansal
2. Kullanıcıyı bul
3. "Düzenle" butonuna tıkla
4. Tutar gir (örn: 100 veya -50)
5. Sebep yaz
6. Kaydet
7. ✅ Bakiye güncellendi!
```

---

## 🔍 ARAMA VE FİLTRELEME

### Kullanıcı Arama
- İsim ile ara: "Sedat"
- Email ile ara: "sedat@gmail.com"
- Filtre: Tümü / Çiçekçi / Kurye

### Sipariş Arama
- Sipariş no ile ara: "CK-1771635488041"
- Müşteri adı ile ara: "Ahmet"
- Filtre: Tümü / Beklemede / Atandı / Yolda / Teslim

---

## 📊 DASHBOARD METRİKLERİ

Dashboard'da görebileceğin metrikler:
- ✅ Aktif Siparişler
- ✅ Çevrimiçi Kuryeler
- ✅ Günlük Gelir
- ✅ Başarı Oranı
- ✅ Bugün Tamamlanan
- ✅ Bugün İptal
- ✅ Onay Bekleyen
- ✅ Canlı Aktivite (son 20 işlem)

---

## ⚙️ AYARLAR

### Komisyon Ayarları
```
1. Sol menü → Ayarlar
2. Kurye Komisyon Oranı: %20 (varsayılan)
3. Çiçekçi Komisyon Oranı: %20 (varsayılan)
4. Kaydet
```

### Sipariş Ayarları
```
1. Sol menü → Ayarlar
2. Minimum Sipariş Tutarı: ₺50
3. Maximum Sipariş Tutarı: ₺5000
4. Teklif Süresi: 30 dakika
5. Kaydet
```

---

## 🔒 GÜVENLİK

### Admin Bilgileri
- **UID**: admin_master
- **Email**: st@gmail.com
- **Password**: tiespist786593*
- **Yetki**: Tam erişim (read, write, delete)

### Audit Log
Tüm işlemler otomatik loglanır:
- Kullanıcı silme
- Kullanıcı engelleme
- Sipariş iptali
- Bakiye düzenleme
- Ayar değişiklikleri

---

## 🧪 TEST KOMUTU

Admin panelini test et:
```bash
cd app
node scripts/test-admin-panel.cjs
```

Sonuç: ✅ TÜM TESTLER BAŞARILI

---

## 📱 RESPONSIVE TASARIM

### Desktop (> 1024px)
- Sol sidebar menü
- 3-4 sütun grid
- Tam özellikler

### Mobile (< 640px)
- Hamburger menü
- Tek sütun
- Touch-friendly butonlar

---

## 🆘 SORUN GİDERME

### Giriş Yapamıyorum
- Email doğru mu? `st@gmail.com`
- Şifre doğru mu? `tiespist786593*`
- Firebase bağlantısı var mı?

### Kullanıcılar Görünmüyor
- Firebase bağlantısını kontrol et
- Console'da hata var mı?
- `npm run dev` ile dev server çalışıyor mu?

### İşlem Başarısız
- Firebase rules deploy edildi mi?
- Admin kullanıcısı oluşturuldu mu?
- Internet bağlantısı var mı?

---

## 📞 DESTEK

### Test Komutu
```bash
node scripts/test-admin-panel.cjs
```

### Build Komutu
```bash
npm run build
```

### Dev Server
```bash
npm run dev
```

---

## 🎯 KISA YOLLAR

| Tuş | İşlem |
|-----|-------|
| `Ctrl + R` | Sayfayı yenile |
| `Esc` | Modal'ı kapat |
| `Tab` | Sonraki alana geç |

---

## ✅ KONTROL LİSTESİ

Başlamadan önce kontrol et:
- [ ] Firebase bağlantısı çalışıyor
- [ ] Admin kullanıcısı oluşturuldu
- [ ] Firebase rules deploy edildi
- [ ] Dev server çalışıyor
- [ ] Giriş bilgileri hazır

---

**Hazırsın! Admin panelini kullanmaya başla! 🚀**

---

**Son Güncelleme**: 24 Şubat 2026
**Versiyon**: 1.0.0
**Durum**: ✅ PRODUCTION READY
