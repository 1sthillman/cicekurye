# Hızlı Test Rehberi

## Test Edilecek Özellikler

### 1. Komisyon Sistemi (%20)

#### Kurye Tarafı Test
1. Kurye hesabıyla giriş yap
2. "Müsait Siparişler" sayfasına git
3. ✅ Kontrol: Kazanç tutarları net tutar mı? (örn: ₺80)
4. ✅ Kontrol: "Kazancınız" etiketi kullanılıyor mu?
5. Bir siparişe "Kabul Et" tıkla
6. ✅ Kontrol: "Mağazanın ödemeyi onaylaması bekleniyor" mesajı geldi mi?

#### Çiçekçi Tarafı Test
1. Çiçekçi hesabıyla giriş yap
2. "Siparişler" sayfasına git
3. Pending_payment durumundaki siparişi bul
4. ✅ Kontrol: Ödeme modalı otomatik açıldı mı?
5. ✅ Kontrol: Tutar dökümü görünüyor mu?
   - Kurye Ücreti: ₺80
   - Platform Komisyonu (%20): ₺20
   - Toplam: ₺100
6. "Cüzdan Bakiyesi" ile öde
7. ✅ Kontrol: Ödeme başarılı mı?
8. ✅ Kontrol: Sipariş "Atandı" durumuna geçti mi?

### 2. Teklif Sistemi

#### Kurye Teklif Verme
1. Kurye hesabıyla giriş yap
2. Bir siparişe "Teklif Ver" tıkla
3. ✅ Kontrol: Hızlı seçim butonları net tutar gösteriyor mu?
4. ₺60 teklif ver
5. ✅ Kontrol: "Net Kazancınız: ₺60" gösteriyor mu?
6. Teklifi gönder
7. ✅ Kontrol: "Teklifiniz gönderildi" mesajı geldi mi?

#### Çiçekçi Teklif Kabul
1. Çiçekçi hesabıyla giriş yap
2. Pending siparişte "X Teklif Görüntüle" tıkla
3. ✅ Kontrol: Teklifler görünüyor mu?
4. ✅ Kontrol: "Kurye Teklifi: ₺60 (net tutar)" yazıyor mu?
5. ✅ Kontrol: "Tasarruf: ₺20" gösteriyor mu?
6. "Teklifi Kabul Et" tıkla
7. ✅ Kontrol: Ödeme modalı açıldı mı?
8. ✅ Kontrol: Toplam ₺75 (₺60 + ₺15) mi?

### 3. Hata Durumları

#### Yetersiz Bakiye
1. Çiçekçi hesabında bakiye < sipariş tutarı
2. Ödeme modalında "Cüzdan Bakiyesi" seç
3. ✅ Kontrol: "Yetersiz bakiye" uyarısı var mı?
4. ✅ Kontrol: Buton disabled mı?

#### Temp ID Hatası (Düzeltildi)
1. Yeni sipariş oluştur
2. Hemen kurye ile kabul et
3. ✅ Kontrol: Hata almıyor musun?
4. ✅ Kontrol: "Sipariş henüz hazır değil" mesajı gelirse birkaç saniye bekle

## Hızlı Kontrol Listesi

### Kurye Görünümü
- [ ] Net tutar görünüyor (₺80)
- [ ] "Kazancınız" etiketi
- [ ] Komisyondan habersiz
- [ ] Kabul butonu çalışıyor
- [ ] Teklif modalı doğru

### Çiçekçi Görünümü
- [ ] Teklif kabul butonu var
- [ ] Ödeme modalı açılıyor
- [ ] Brüt tutar gösteriyor (₺100)
- [ ] Komisyon dökümü var
- [ ] Cüzdan ödemesi çalışıyor
- [ ] Kart ödemesi çalışıyor

### Sistem
- [ ] Bildirimler gidiyor
- [ ] Real-time güncellemeler
- [ ] Wallet transaction kaydediliyor
- [ ] Order durumları doğru

## Örnek Test Senaryosu

### Senaryo: Tam Akış Testi

1. **Çiçekçi:** Yeni sipariş oluştur (max ₺100)
2. **Kurye:** Müsait siparişlerde ₺80 görüyor
3. **Kurye:** "Kabul Et" tıkla
4. **Çiçekçi:** Ödeme modalı açılıyor (₺100)
5. **Çiçekçi:** Cüzdan ile öde
6. **Sistem:** Order "Atandı" oluyor
7. **Kurye:** "Teslimatlarım"da görünüyor
8. **Kurye:** Teslim et
9. **Kurye:** Cüzdana ₺80 yatıyor
10. **Platform:** ₺20 komisyon alıyor

### Beklenen Sonuç
- ✅ Kurye ₺80 aldı
- ✅ Çiçekçi ₺100 ödedi
- ✅ Platform ₺20 aldı
- ✅ Toplam: ₺100 = ₺80 + ₺20

## Sorun Giderme

### Kurye Net Tutar Görmüyor
- `calculateCourierNetAmount()` import edilmiş mi?
- Console'da hata var mı?
- Sayfayı yenile

### Çiçekçi Ödeme Modalı Açılmıyor
- Order `pending_payment` durumunda mı?
- `showPaymentModal` state doğru mu?
- Console'da hata var mı?

### Ödeme Başarısız
- Wallet balance yeterli mi?
- Firebase bağlantısı var mı?
- Console'da hata mesajı var mı?

## Hızlı Komutlar

```bash
# Dev server başlat
npm run dev

# Firebase emulator
firebase emulators:start

# Build
npm run build

# Android APK
cd android && ./gradlew assembleDebug
```

## İletişim

Sorun olursa:
1. Console'u kontrol et (F12)
2. Network sekmesini kontrol et
3. Firebase console'u kontrol et
4. Hata mesajını kaydet

---

**Test Süresi:** ~15 dakika
**Kritik Özellikler:** Komisyon, Teklif, Ödeme
**Durum:** Test Edilmeye Hazır ✅
