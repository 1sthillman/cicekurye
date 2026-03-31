# Firebase Index Kurulumu

## Sorun
```
Error syncing products: FirebaseError: The query requires an index.
```

## Çözüm: Manuel Index Oluşturma

### Yöntem 1: Otomatik Link (EN KOLAY)

1. Konsol'daki hatayı kopyala
2. Şu linke tıkla (hata mesajındaki link):
   ```
   https://console.firebase.google.com/v1/r/project/rulopos/firestore/indexes?create_composite=...
   https://console.firebase.google.com/v1/r/project/rulopos/firestore/indexes?create_composite=...
   ```
3. Firebase Console açılacak
4. "Create Index" butonuna tıkla
5. 2-3 dakika bekle (index oluşturulacak)

### Yöntem 2: Manuel Oluşturma

1. Firebase Console'a git: https://console.firebase.google.com
2. Projeyi seç: `rulopos`
3. Sol menüden "Firestore Database" seç
4. Üst menüden "Indexes" sekmesine tıkla
5. "Create Index" butonuna tıkla
6. Şu bilgileri gir:
   - Collection ID: `products`
   - Fields:
     * Field: `floweristId`, Order: `Ascending`
     * Field: `createdAt`, Order: `Descending`
7. "Create" butonuna tıkla
8. 2-3 dakika bekle

### Yöntem 3: Firebase CLI (Gelişmiş)

Eğer Firebase CLI kuruluysa:

```bash
cd app
npx firebase-tools deploy --only firestore:indexes
```

## Index Durumunu Kontrol Etme

1. Firebase Console > Firestore Database > Indexes
2. Status sütununda "Building" yazıyorsa bekle
3. Status "Enabled" olunca hazır

## Gerekli Index'ler

Şu index'ler zaten `firestore.indexes.json` dosyasında tanımlı:

```json
{
  "collectionGroup": "products",
  "fields": [
    { "fieldPath": "floweristId", "order": "ASCENDING" },
    { "fieldPath": "createdAt", "order": "DESCENDING" }
  ]
}
```

## Sorun Devam Ederse

1. Tarayıcı cache'ini temizle
2. Sayfayı yenile (F5)
3. 5 dakika bekle (index oluşturma süresi)
4. Hala hata varsa konsola bak, yeni bir index linki olabilir

## Not

- Index oluşturma 2-10 dakika sürebilir
- Büyük veritabanlarında daha uzun sürebilir
- Index oluşturulurken uygulama çalışmaya devam eder
- IndexedDB sayesinde offline çalışır
