# ÇiçekKurye v4.6.2 - Camera Bokeh Effect

## Yapılan Değişiklikler

### Kamera Bokeh Efekti 📸
Sipariş kartlarının sağ üst köşesinde **profesyonel kamera bokeh** efekti:

**3 Katmanlı Bokeh Sistemi:**
1. **Ana Bokeh** (w-32 h-32): Opacity 0.80, blur-2xl - Geniş, yumuşak dış halka
2. **İkincil Bokeh** (inset-2): Opacity 0.60, blur-xl - Orta katman, geçiş
3. **Merkez Parlama** (inset-8): Opacity 0.90, blur-md - Yoğun merkez ışık

**Görsel Efekt:**
```
     ╭─────────────╮
     │    ░░░░░    │  ← Ana bokeh (yumuşak)
     │   ░▒▒▒▒░    │  ← İkincil (geçiş)
     │   ░▒██▒░    │  ← Merkez (parlak)
     │    ░▒▒░     │
     ╰─────────────╯
```

**Durum Renkleri:**
- 🟡 **Amber** (Bekliyor) - Sıcak sarı bokeh
- 🔵 **Blue** (Atandı) - Mavi bokeh
- 🟣 **Purple** (Alındı) - Mor bokeh
- 🔷 **Cyan** (Yolda) - Turkuaz bokeh
- 🟢 **Emerald** (Teslim Edildi) - Yeşil bokeh
- 🔴 **Red** (İptal Edildi) - Kırmızı bokeh

**Teknik Detaylar:**
- Pozisyon: `absolute top-0 right-0 -mr-12 -mt-12`
- Boyut: 128px x 128px (w-32 h-32)
- Overflow: hidden (taşma yok)
- Katmanlar: 3 adet nested div
- Blur seviyeleri: 2xl → xl → md (dıştan içe)

## Dosya Değişiklikleri
- `app/src/components/orders/ModernOrderCard.tsx` - 3 katmanlı bokeh sistemi

## Build Bilgileri
- Version: 4.6.2
- Build Date: 23.02.2026
- APK: CICEKURYE-v4.6.2-CAMERA-BOKEH.apk
- Size: 16.7 MB

## Görsel Sonuç
Artık sipariş kartlarının sağ üst köşesinde **profesyonel kamera bokeh** efekti var. Durum değiştiğinde renk değişimi çok daha belirgin ve estetik görünüyor. Kamera lens bokeh'i gibi yumuşak, yuvarlak, katmanlı bir ışık efekti.
