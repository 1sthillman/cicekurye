# 💰 KOMİSYON HESAPLAMA ÖRNEKLERİ

## 🎯 TEMEL KURAL

**Komisyon her zaman kuryenin teklif ettiği tutardan hesaplanır!**

---

## 📊 SENARYO 1: STANDART TEKLİF

### Çiçekçi Maksimum: ₺100 | Kurye Teklifi: ₺100

```
┌─────────────────────────────────────────────┐
│  KURYE TARAF                                │
├─────────────────────────────────────────────┤
│  Teklif Tutarı:        ₺100.00              │
│  Komisyon (-%15):      -₺15.00              │
│  ─────────────────────────────              │
│  NET KAZANÇ:           ₺85.00 ✅            │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  ÇİÇEKÇİ TARAF                              │
├─────────────────────────────────────────────┤
│  Kurye Ücreti:         ₺100.00              │
│  Komisyon (+%15):      +₺15.00              │
│  ─────────────────────────────              │
│  TOPLAM ÖDEME:         ₺115.00 ✅           │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  PLATFORM                                   │
├─────────────────────────────────────────────┤
│  Kurye Komisyonu:      ₺15.00               │
│  Çiçekçi Komisyonu:    ₺15.00               │
│  ─────────────────────────────              │
│  TOPLAM KAZANÇ:        ₺30.00 (%30)         │
└─────────────────────────────────────────────┘

DURUM: ✅ Dengeli teklif
```

---

## 📊 SENARYO 2: DÜŞÜK TEKLİF (Tasarruf)

### Çiçekçi Maksimum: ₺100 | Kurye Teklifi: ₺80

```
┌─────────────────────────────────────────────┐
│  KURYE TARAF                                │
├─────────────────────────────────────────────┤
│  Teklif Tutarı:        ₺80.00               │
│  Komisyon (-%15):      -₺12.00              │
│  ─────────────────────────────              │
│  NET KAZANÇ:           ₺68.00 ✅            │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  ÇİÇEKÇİ TARAF                              │
├─────────────────────────────────────────────┤
│  Kurye Ücreti:         ₺80.00               │
│  Komisyon (+%15):      +₺12.00              │
│  ─────────────────────────────              │
│  TOPLAM ÖDEME:         ₺92.00 ✅            │
│                                             │
│  💰 TASARRUF:          ₺23.00               │
│     (₺115 - ₺92)                            │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  PLATFORM                                   │
├─────────────────────────────────────────────┤
│  Kurye Komisyonu:      ₺12.00               │
│  Çiçekçi Komisyonu:    ₺12.00               │
│  ─────────────────────────────              │
│  TOPLAM KAZANÇ:        ₺24.00 (%30)         │
└─────────────────────────────────────────────┘

DURUM: ✅ Çok iyi teklif! Çiçekçi ₺23 tasarruf ediyor
```

---

## 📊 SENARYO 3: YÜKSEK TEKLİF (Ek Maliyet)

### Çiçekçi Maksimum: ₺100 | Kurye Teklifi: ₺130

```
┌─────────────────────────────────────────────┐
│  KURYE TARAF                                │
├─────────────────────────────────────────────┤
│  Teklif Tutarı:        ₺130.00              │
│  Komisyon (-%15):      -₺19.50              │
│  ─────────────────────────────              │
│  NET KAZANÇ:           ₺110.50 ✅           │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  ÇİÇEKÇİ TARAF                              │
├─────────────────────────────────────────────┤
│  Kurye Ücreti:         ₺130.00              │
│  Komisyon (+%15):      +₺19.50              │
│  ─────────────────────────────              │
│  TOPLAM ÖDEME:         ₺149.50 ⚠️           │
│                                             │
│  ⚠️ EK MALİYET:        +₺34.50              │
│     (₺149.50 - ₺115)                        │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  PLATFORM                                   │
├─────────────────────────────────────────────┤
│  Kurye Komisyonu:      ₺19.50               │
│  Çiçekçi Komisyonu:    ₺19.50               │
│  ─────────────────────────────              │
│  TOPLAM KAZANÇ:        ₺39.00 (%30)         │
└─────────────────────────────────────────────┘

DURUM: ⚠️ Pahalı teklif! Çiçekçi ₺34.50 fazla ödeyecek
```

---

## 📊 SENARYO 4: ÇOK YÜKSEK TEKLİF

### Çiçekçi Maksimum: ₺100 | Kurye Teklifi: ₺150

```
┌─────────────────────────────────────────────┐
│  KURYE TARAF                                │
├─────────────────────────────────────────────┤
│  Teklif Tutarı:        ₺150.00              │
│  Komisyon (-%15):      -₺22.50              │
│  ─────────────────────────────              │
│  NET KAZANÇ:           ₺127.50 ✅           │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  ÇİÇEKÇİ TARAF                              │
├─────────────────────────────────────────────┤
│  Kurye Ücreti:         ₺150.00              │
│  Komisyon (+%15):      +₺22.50              │
│  ─────────────────────────────              │
│  TOPLAM ÖDEME:         ₺172.50 ❌           │
│                                             │
│  ❌ EK MALİYET:        +₺57.50              │
│     (₺172.50 - ₺115)                        │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  PLATFORM                                   │
├─────────────────────────────────────────────┤
│  Kurye Komisyonu:      ₺22.50               │
│  Çiçekçi Komisyonu:    ₺22.50               │
│  ─────────────────────────────              │
│  TOPLAM KAZANÇ:        ₺45.00 (%30)         │
└─────────────────────────────────────────────┘

DURUM: ❌ Çok pahalı! Çiçekçi muhtemelen reddedecek
```

---

## 📊 KARŞILAŞTIRMA TABLOSU

### Çiçekçi Maksimum: ₺100

| Kurye<br/>Teklifi | Kurye<br/>Alacak | Çiçekçi<br/>Ödeyecek | Platform<br/>Kazanç | Çiçekçi<br/>Durumu | Kabul<br/>Şansı |
|:-:|:-:|:-:|:-:|:-:|:-:|
| ₺60 | ₺51 | ₺69 | ₺18 | ₺46 tasarruf | ⭐⭐⭐⭐⭐ |
| ₺70 | ₺59.50 | ₺80.50 | ₺21 | ₺34.50 tasarruf | ⭐⭐⭐⭐⭐ |
| ₺80 | ₺68 | ₺92 | ₺24 | ₺23 tasarruf | ⭐⭐⭐⭐⭐ |
| ₺90 | ₺76.50 | ₺103.50 | ₺27 | ₺11.50 tasarruf | ⭐⭐⭐⭐ |
| ₺100 | ₺85 | ₺115 | ₺30 | Maksimum | ⭐⭐⭐⭐ |
| ₺110 | ₺93.50 | ₺126.50 | ₺33 | ₺11.50 fazla | ⭐⭐⭐ |
| ₺120 | ₺102 | ₺138 | ₺36 | ₺23 fazla | ⭐⭐ |
| ₺130 | ₺110.50 | ₺149.50 | ₺39 | ₺34.50 fazla | ⭐ |
| ₺150 | ₺127.50 | ₺172.50 | ₺45 | ₺57.50 fazla | ❌ |

---

## 🎨 ARAYÜZDE NASIL GÖRÜNTÜLENİYOR?

### Teklif Kartı (Çiçekçi Görünümü)

```
┌─────────────────────────────────────────────┐
│  👤 Ahmet Yılmaz                            │
│  ⭐ 4.8  🏆 156 teslimat                    │
├─────────────────────────────────────────────┤
│                                             │
│  Kurye Teklifi        Tahmini Süre         │
│  ₺130.00 🔴          25 dk                 │
│  Net tutar                                  │
│                                             │
│  Ek Maliyet                                 │
│  +₺34.50 🔴                                │
│                                             │
├─────────────────────────────────────────────┤
│  [  Teklifi Kabul Et  ]                    │
└─────────────────────────────────────────────┘

🔴 Kırmızı = Maksimumdan yüksek
🟢 Yeşil = Maksimumdan düşük veya eşit
```

### Düşük Teklif Örneği

```
┌─────────────────────────────────────────────┐
│  👤 Mehmet Demir                            │
│  ⭐ 4.9  🏆 203 teslimat                    │
├─────────────────────────────────────────────┤
│                                             │
│  Kurye Teklifi        Tahmini Süre         │
│  ₺80.00 🟢           20 dk                 │
│  Net tutar                                  │
│                                             │
│  Tasarruf                                   │
│  ₺23.00 🟢                                 │
│                                             │
├─────────────────────────────────────────────┤
│  [  Teklifi Kabul Et  ]                    │
└─────────────────────────────────────────────┘

🟢 Yeşil = İyi teklif, tasarruf var!
```

---

## 💡 ÖNEMLİ NOKTALAR

### 1. Komisyon Nereden Kesilir?

```
❌ YANLIŞ: Maksimum ücretten kesilir
✅ DOĞRU: Kuryenin teklif ettiği tutardan kesilir

Örnek:
Maksimum: ₺100
Kurye Teklifi: ₺130

Komisyon ₺100'den mi kesilir? ❌ HAYIR
Komisyon ₺130'dan mı kesilir? ✅ EVET
```

### 2. Çiçekçi Koruması

```
✅ Yüksek teklifler KIRMIZI gösterilir
✅ Ek maliyet açıkça belirtilir
✅ Çiçekçi kabul etmek zorunda değil
✅ Başka kurye bekleyebilir
```

### 3. Kurye Stratejisi

```
💡 Düşük teklif = Yüksek kabul şansı
⚠️ Yüksek teklif = Düşük kabul şansı

Akıllı kurye:
- Maksimum ücreti görür
- Biraz altında teklif verir
- Hızlı kabul edilir
- Daha fazla iş yapar
```

---

## 🎯 FORMÜLLER

### Kurye Net Kazancı
```
Net Kazanç = Teklif - (Teklif × 0.15)
Net Kazanç = Teklif × 0.85

Örnek: ₺130 × 0.85 = ₺110.50
```

### Çiçekçi Ödemesi
```
Toplam Ödeme = Teklif + (Teklif × 0.15)
Toplam Ödeme = Teklif × 1.15

Örnek: ₺130 × 1.15 = ₺149.50
```

### Platform Komisyonu
```
Platform = (Teklif × 0.15) + (Teklif × 0.15)
Platform = Teklif × 0.30

Örnek: ₺130 × 0.30 = ₺39
```

---

## 🚀 HIZLI HESAPLAMA

### Kurye İçin (Net Kazanç)
```
Teklif × 0.85 = Net Kazanç

₺50 × 0.85 = ₺42.50
₺80 × 0.85 = ₺68.00
₺100 × 0.85 = ₺85.00
₺130 × 0.85 = ₺110.50
₺150 × 0.85 = ₺127.50
```

### Çiçekçi İçin (Toplam Ödeme)
```
Teklif × 1.15 = Toplam Ödeme

₺50 × 1.15 = ₺57.50
₺80 × 1.15 = ₺92.00
₺100 × 1.15 = ₺115.00
₺130 × 1.15 = ₺149.50
₺150 × 1.15 = ₺172.50
```

---

## 🎉 SONUÇ

### ✅ ANA KURAL

**Komisyon her zaman kuryenin teklif ettiği tutardan hesaplanır!**

- Kurye ₺80 teklif eder → ₺80'den %15 kesilir
- Kurye ₺100 teklif eder → ₺100'den %15 kesilir
- Kurye ₺130 teklif eder → ₺130'dan %15 kesilir

### 💡 MANTIK

Bu sistem:
- ✅ Adil ve şeffaf
- ✅ Rekabetçi fiyatlandırmayı teşvik eder
- ✅ Çiçekçiyi korur (yüksek teklifleri reddedebilir)
- ✅ Kuryeyi teşvik eder (düşük teklif = hızlı kabul)

---

**Hazırlayan:** Kiro AI  
**Tarih:** 24 Şubat 2026  
**Konu:** Komisyon Hesaplama Örnekleri
