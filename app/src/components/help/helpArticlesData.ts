// Comprehensive Help Articles Database - Professional, No Emojis

export interface HelpArticle {
  id: string;
  title: string;
  category: string;
  categoryId: string;
  content: string;
  relatedArticles: string[];
  tags: string[];
  role: 'flowerist' | 'courier' | 'both';
}

// ==================== FLOWERIST ARTICLES ====================

export const floweristArticles: HelpArticle[] = [
  // SIPARIŞ YÖNETIMI
  {
    id: 'f001',
    title: 'Yeni Sipariş Nasıl Oluşturulur',
    category: 'Sipariş Yönetimi',
    categoryId: 'order-management',
    role: 'flowerist',
    tags: ['sipariş', 'oluşturma', 'başlangıç'],
    content: `Yeni Sipariş Oluşturma Rehberi

ADIM 1: Sipariş Formunu Açma
1. Ana sayfada "Yeni Sipariş" butonuna tıklayın
2. Sipariş oluşturma formu 3 adımdan oluşur

ADIM 2: Ürün Bilgileri

Ürün Ekleme:
- Ürün adını girin (örn: "Kırmızı Gül Buketi")
- Açıklama ekleyin (örn: "11 adet kırmızı gül")
- Adet belirleyin
- İsterseniz ürün fotoğrafı yükleyin (önerilen)

Birden Fazla Ürün:
- "Ürün Ekle" butonuna tıklayarak birden fazla ürün ekleyebilirsiniz
- Her ürün için ayrı fotoğraf yükleyebilirsiniz
- Eklenen ürünleri silmek için çöp kutusu ikonuna tıklayın

ADIM 3: Müşteri Bilgileri

Zorunlu Alanlar:
- Müşteri adı ve soyadı
- Telefon numarası (0XXX XXX XX XX formatında)
- Teslimat adresi (detaylı adres)

Konum Bilgisi:
Sistem otomatik olarak adresten koordinat çıkarır:
- İstanbul, Kadıköy gibi şehir/ilçe adları tanınır
- Google Maps linki yapıştırabilirsiniz
- Manuel koordinat girişi gerekmez

Ek Notlar:
- Müşteri taleplerine göre not ekleyin
- Örnek: "Kapıda ödeme", "Zil çalmayın", "Komşuya bırakılabilir"

ADIM 4: Teslimat Detayları

Tarih ve Saat:
- Teslimat tarihini seçin
- Saat aralığı belirleyin (2 saatlik dilimler)

Kurye Ücreti:
- Maksimum kurye ücretini belirleyin
- Mesafeye göre önerilen ücret gösterilir
- Kuryeler bu tutara kadar veya daha düşük teklif verebilir

Mesafe Hesaplama:
- Dükkan konumunuz ile teslimat adresi arası mesafe otomatik hesaplanır
- Doğru mesafe için dükkan konumunuzu ayarlarda güncelleyin

Sipariş Sonrası:
- Sipariş oluşturulduktan sonra kuryeler teklif vermeye başlar
- Bildirim alırsınız
- Teklifleri "Siparişlerim" sayfasından görüntüleyebilirsiniz

Önemli Notlar:
- Ürün fotoğrafı eklemek kuryelerin işini kolaylaştırır
- Detaylı adres teslimat süresini kısaltır
- Yüksek kurye ücreti daha çok teklif almanızı sağlar`,
    relatedArticles: ['f002', 'f003', 'f004', 'f010']
  },
  {
    id: 'f002',
    title: 'Kurye Tekliflerini Değerlendirme',
    category: 'Teklif Sistemi',
    categoryId: 'bids',
    role: 'flowerist',
    tags: ['teklif', 'kurye', 'seçim'],
    content: `Kurye Teklifi Değerlendirme Rehberi

Teklif Bildirimi:
Siparişinize teklif geldiğinde:
- Anlık bildirim alırsınız
- "Siparişlerim" sayfasında "X Teklif" butonu görünür
- Butona tıklayarak teklif detaylarını görüntüleyin

Teklif Kriterleri:

1. Fiyat Analizi
- Yeşil Renk: Maksimum ücretinizden düşük (tasarruf)
- Kırmızı Renk: Maksimum ücretinizden yüksek (ek maliyet)
- Tasarruf/ek maliyet tutarı açıkça gösterilir

2. Kurye Profili
- Puan: 4.5+ puan güvenilir kurye göstergesidir
- Teslimat Sayısı: 100+ teslimat deneyimli kurye demektir
- İsim: Kurye adı ve profil fotoğrafı

3. Teslimat Süresi
- Tahmini teslimat süresi dakika cinsinden
- Acil siparişler için kısa süre önemlidir
- Trafik durumu dikkate alınmaz

4. Kurye Mesajı
- Bazı kuryeler özel mesaj ekler
- "Hızlı teslimat garantisi" gibi notlar
- Mesaj opsiyoneldir

Teklif Sıralama:
Teklifler otomatik olarak sıralanır:
1. En düşük fiyat en üstte
2. Aynı fiyatta yüksek puanlı kurye öncelikli
3. "En Düşük" etiketi ile işaretlenir

Karar Verme Süreci:

Hızlı Karar:
- İlk 5 dakikada gelen teklifler genelde iyidir
- Çok beklerseniz kuryeler başka sipariş alabilir
- Ortalama 3-5 teklif gelir

Karşılaştırma:
- Fiyat farkını kontrol edin
- Kurye puanını değerlendirin
- Teslimat süresini karşılaştırın

Kabul Etme:
- "Teklifi Kabul Et" butonuna tıklayın
- Kurye otomatik bilgilendirilir
- Sipariş durumu "Atandı" olur

Teklif Gelmezse:

Olası Nedenler:
- Maksimum ücret düşük olabilir
- Teslimat adresi çok uzak olabilir
- Teslimat saati uygun olmayabilir

Çözümler:
1. Maksimum ücreti %20-30 artırın
2. Teslimat saatini esnekleştirin
3. 10-15 dakika bekleyin
4. Destek ekibi ile görüşün

Teklif Sonrası:
- Kurye dükkanınıza gelecek
- Ürünü teslim alacak
- Müşteriye götürecek
- Teslimat tamamlandığında bildirim alırsınız

İpuçları:
- Yüksek puanlı kuryeler daha güvenilirdir
- Düşük fiyat her zaman en iyi seçenek olmayabilir
- Acil siparişlerde hız önemlidir
- Deneyimli kuryeler sorun çözme konusunda iyidir`,
    relatedArticles: ['f001', 'f003', 'f005', 'f011']
  },
  {
    id: 'f003',
    title: 'Sipariş İptal İşlemleri ve Kurallar',
    category: 'İptal ve İade',
    categoryId: 'cancellation-refund',
    role: 'flowerist',
    tags: ['iptal', 'iade', 'kurallar'],
    content: `Sipariş İptal Rehberi

İptal Süreleri ve Ücretler:

Teklif Bekleniyor Durumu:
- Ücret: Ücretsiz iptal
- Süre: Sınırsız
- Etki: Yok

Kurye Atandı (Ürün Alınmadı):
- Ücret: 20 TL iptal cezası
- Neden: Kurye yola çıkmış olabilir
- Ödeme: Bakiyenizden kesilir

Kurye Ürünü Aldı:
- Ücret: 50 TL iptal cezası + kurye ücreti
- Neden: Kurye zaman ve yakıt harcamış
- Ödeme: Toplam tutar bakiyenizden kesilir

Teslimat Yolda:
- İptal: Mümkün değil
- Alternatif: Müşteri ile görüşün
- Çözüm: Teslimat tamamlanmalı

İptal Nasıl Yapılır:

Adım 1: Sipariş Seçimi
1. "Siparişlerim" sayfasına gidin
2. İptal etmek istediğiniz siparişi bulun
3. Üç nokta menüsüne tıklayın

Adım 2: İptal Nedeni
Zorunlu olarak bir neden seçin:
- Müşteri vazgeçti
- Ürün stokta yok
- Yanlış sipariş oluşturuldu
- Kurye gelmedi
- Kurye çok geç kaldı
- Müşteri ile iletişim kurulamadı
- Adres hatalı
- Acil durum
- Diğer

Adım 3: Detay Ekleme
- İsteğe bağlı detay yazabilirsiniz
- Detay eklemek sorun çözümünü hızlandırır
- Maksimum 300 karakter

Adım 4: Onaylama
- İptal butonuna tıklayın
- İşlem geri alınamaz
- Kurye otomatik bilgilendirilir

İptal Etkileri:

Hesap Durumu:
- Ayda 3 iptal: Uyarı mesajı
- Ayda 5 iptal: Hesap incelemesi
- Ayda 10+ iptal: Hesap askıya alınabilir

Kurye İlişkileri:
- Sık iptal kuryelerle ilişkiyi etkiler
- Kuryeler sizi tercih etmeyebilir
- Teklif sayısı azalabilir

Müşteri Memnuniyeti:
- Müşteri kaynaklı iptaller etkilemez
- Stok sorunu iptalleri normaldir
- Acil durum iptalleri anlaşılır

Ücretsiz İptal Durumları:

Kurye Kusuru:
- Kurye 30+ dakika geç kalırsa
- Kurye hiç gelmezse
- Kurye iletişime geçmezse

Sistem Sorunu:
- Uygulama hatası
- Ödeme sistemi sorunu
- Teknik arıza

Müşteri Sorunu:
- Müşteri adresi yanlış
- Müşteri evde yok (kurye onayı ile)
- Müşteri ödeme yapmadı

İptal Sonrası:

Otomatik İşlemler:
- Sipariş durumu "İptal Edildi" olur
- Kurye bilgilendirilir
- İptal nedeni kaydedilir

Manuel İşlemler:
- Müşterinize bilgi verin
- Gerekirse yeni sipariş oluşturun
- Destek ekibi ile görüşün

İptal Önleme İpuçları:

Sipariş Öncesi:
- Stok kontrolü yapın
- Müşteri bilgilerini doğrulayın
- Teslimat saatini netleştirin

Sipariş Sırası:
- Doğru ürün bilgisi girin
- Detaylı adres yazın
- Uygun kurye ücreti belirleyin

Sipariş Sonrası:
- Kurye ile iletişimde kalın
- Müşteri ile koordinasyon sağlayın
- Sorunları hemen bildirin

Destek:
İptal ile ilgili sorularınız için:
- Telefon: 0850 XXX XX XX
- E-posta: destek@cicekkurye.com
- Canlı destek: 7/24 aktif`,
    relatedArticles: ['f001', 'f002', 'f006', 'f007']
  },
  {
    id: 'f004',
    title: 'Kurye Gelmedi Sorunu Çözümü',
    category: 'Kurye Sorunları',
    categoryId: 'courier-issues',
    role: 'flowerist',
    tags: ['kurye', 'gelmedi', 'sorun'],
    content: `Kurye Gelmedi Sorunu Çözüm Rehberi

İlk 15 Dakika:

1. Kurye İletişimi
- Sipariş detaylarında kurye telefonu var
- Kuryeyi arayın
- Konumunu sorun
- Tahmini varış süresini öğrenin

2. Durum Kontrolü
- Trafik durumu
- Hava koşulları
- Yol çalışması
- Kurye başka siparişte mi?

15-30 Dakika:

1. İkinci İletişim
- Tekrar arayın
- SMS gönderin
- Uygulama üzerinden mesaj atın

2. Uygulama Bildirimi
- "Siparişlerim" sayfasına gidin
- Sipariş detaylarını açın
- "Kurye Gecikmesi" butonuna tıklayın
- Destek ekibi kurye ile iletişime geçer

30+ Dakika:

1. Kurye Gelmedi Bildirimi
- "Kurye Gelmedi" butonuna tıklayın
- Sistem otomatik işlem başlatır
- Yeni kurye aranmaya başlanır

2. Otomatik İşlemler
- İlk kurye cezalandırılır
- Teslimat ücreti iade edilir
- Öncelikli yeni kurye atanır
- Size bildirim gelir

Müşteri İletişimi:

1. Bilgilendirme
- Müşteriyi hemen arayın
- Durumu açıklayın
- Özür dileyin
- Yeni tahmini süre verin

2. Alternatif Çözümler
- Teslimat saatini değiştirin
- Başka gün teklif edin
- İndirim yapın
- Hediye ekleyin

Acil Durum:

1. Hızlı Çözüm
- Destek hattını arayın: 0850 XXX XX XX
- "Acil" olduğunu belirtin
- Sipariş numarasını verin
- Öncelikli kurye talep edin

2. Alternatif Kurye
- Sistem otomatik yeni kurye arar
- Daha yüksek ücret teklif edebilirsiniz
- Acil teslimat ücreti eklenir

Ücret İadesi:

1. Otomatik İade
- Kurye gelmezse tam iade
- 30+ dakika gecikmede tam iade
- 3-5 iş günü içinde

2. Manuel İade
- Destek ekibi ile görüşün
- Fatura/belge gönderin
- Hızlı işlem yapılır

Önleme İpuçları:

1. Kurye Seçimi
- Yüksek puanlı kuryeler seçin
- Deneyimli kuryeler tercih edin
- Yorumları okuyun

2. Sipariş Detayları
- Doğru adres verin
- Net yol tarifi ekleyin
- Telefon numarasını kontrol edin

3. Zaman Planlaması
- Yoğun saatlerde ekstra süre verin
- Trafik durumunu hesaba katın
- Gerçekçi teslimat saati belirleyin

Kurye gelmezse tüm haklarınız korunur ve tam ücret iadesi yapılır.`,
    relatedArticles: ['f002', 'f003', 'f005', 'f008']
  },
  {
    id: 'f005',
    title: 'Ürün Hasarı ve Tazminat Süreci',
    category: 'Ürün Hasarı',
    categoryId: 'product-damage',
    role: 'flowerist',
    tags: ['hasar', 'tazminat', 'sigorta'],
    content: `Ürün Hasarı Durumunda Yapılacaklar

Hemen Yapılacaklar:

1. Fotoğraf Çekme
- Hasarlı ürünün fotoğrafını çekin
- En az 3 farklı açıdan
- Detayları net gösterin
- Paketleme durumunu da çekin

2. İletişim
- Kurye ile iletişime geçin
- Müşteriye bilgi verin
- Durumu açıklayın
- Özür dileyin

3. Uygulama Bildirimi
- "Siparişlerim" sayfasına gidin
- Sipariş seçin
- "Hasar Bildir" butonuna tıklayın

Hasar Bildirimi Süreci:

Adım 1: Bildirim Formu
- Hasar türünü seçin
- Detaylı açıklama yazın
- Fotoğrafları yükleyin
- Kurye açıklaması ekleyin

Adım 2: İnceleme
- Destek ekibi 24 saat içinde inceler
- Gerekirse ek bilgi ister
- Kurye ile görüşülür
- Karar verilir

Adım 3: Tazminat
- Onaylanan hasarlar için tazminat
- 3-5 iş günü içinde ödeme
- Bakiyenize aktarılır

Tazminat Kriterleri:

Kurye Kusuru:
- Tam tazminat
- Ürün değerinin %100'ü
- Kurye cezalandırılır

Paketleme Yetersiz:
- Kısmi tazminat
- Ürün değerinin %50'si
- Paketleme önerileri

Müşteri Kusuru:
- Tazminat yok
- Müşteri sorumlu
- Belge ile kanıtlanmalı

Sigorta Kapsamı:

Kapsam:
- Tüm teslimat süreci
- Dükkan çıkışından müşteri teslimi
- Maksimum 5.000 TL
- Ürün değerinin %100'ü

Kapsam Dışı:
- Paketleme hataları
- Ürün kalite sorunları
- Doğal bozulma
- Müşteri kaynaklı hasarlar

Yeni Sipariş Oluşturma:

Hızlı Çözüm:
- Hasarlı sipariş için yeni sipariş oluşturun
- Öncelikli kurye atanır
- Teslimat ücreti bizden
- Müşteri memnuniyeti sağlanır

Müşteri İletişimi:
- Durumu açıklayın
- Özür dileyin
- Yeni teslimat süresi verin
- Kompanzasyon teklif edin

Hasar Önleme İpuçları:

Paketleme:
- Sağlam kutu kullanın
- Yeterli dolgu malzemesi
- Su geçirmez ambalaj
- Kırılabilir etiketi

Kurye Seçimi:
- Deneyimli kuryeler
- Yüksek puanlı kuryeler
- Özel taşıma ekipmanı olan

Ürün Hazırlama:
- Taze ürünler
- Sağlam bağlama
- Uygun sıcaklık
- Koruyucu malzeme

Destek:
Hasar konusunda yardım için:
- Telefon: 0850 XXX XX XX
- E-posta: hasar@cicekkurye.com
- Canlı destek: 7/24`,
    relatedArticles: ['f003', 'f004', 'f006', 'f009']
  },
  {
    id: 'f006',
    title: 'Dükkan Konumu Ayarlama',
    category: 'Dükkan Ayarları',
    categoryId: 'shop-settings',
    role: 'flowerist',
    tags: ['konum', 'ayarlar', 'adres'],
    content: `Dükkan Konumu Ayarlama Rehberi

Konum Neden Önemli:

1. Mesafe Hesaplama
- Kuryeler mesafeyi görebilir
- Doğru yol tarifi alırlar
- Teslimat süresi doğru hesaplanır

2. Teklif Alma
- Yakın kuryeler öncelikli görür
- Daha iyi teklifler gelir
- Hızlı teslimat sağlanır

3. Müşteri Memnuniyeti
- Doğru teslimat süresi
- Zamanında ulaşım
- Profesyonel görünüm

Konum Ayarlama Adımları:

Adım 1: Ayarlar Sayfası
1. Ana menüden "Ayarlar" seçin
2. "Dükkan Bilgileri" bölümüne gidin
3. "Konum" sekmesine tıklayın

Adım 2: Konum Alma
1. "Konumumu Al" butonuna tıklayın
2. Tarayıcı izin isteyecek
3. "İzin Ver" seçeneğini seçin
4. GPS koordinatları otomatik alınır

Adım 3: Adres Girişi
1. Açık adres alanını doldurun
2. Detaylı adres yazın
3. Bina no, kat, daire ekleyin
4. Tarif edici bilgiler verin

Adım 4: Doğrulama
1. "Haritada Gör" ile kontrol edin
2. Konum doğru mu kontrol edin
3. Yanlışsa tekrar ayarlayın
4. "Konumu Kaydet" butonuna tıklayın

Açık Adres Örnekleri:

İyi Örnek:
"Kadıköy, Moda Caddesi No:123, Kat:2, Daire:4, Çiçekçi Gül, İstanbul. Kırmızı tabelamız var, cadde üzerinde."

Kötü Örnek:
"Kadıköy"

Detaylı Adres İçermeli:
- İlçe
- Mahalle
- Cadde/Sokak
- Bina numarası
- Kat/Daire
- Dükkan adı
- Tarif edici özellikler

Manuel Koordinat Girişi:

Ne Zaman Kullanılır:
- GPS çalışmıyorsa
- Konum yanlış alınıyorsa
- Hassas konum gerekiyorsa

Nasıl Yapılır:
1. Google Haritalar'ı açın
2. Dükkanınızı bulun
3. Uzun basın
4. Koordinatları kopyalayın
5. Uygulamaya yapıştırın

Koordinat Formatı:
- Enlem: 41.0082
- Boylam: 28.9784
- Virgülle ayrılmış

Konum Güncelleme:

Ne Zaman Güncellemeli:
- Taşınma durumunda
- Adres değişikliğinde
- Yanlış konum tespit edildiğinde

Güncelleme Süreci:
1. Ayarlar → Konum
2. "Konumu Güncelle"
3. Yeni konum al
4. Kaydet

Sorun Giderme:

GPS Çalışmıyor:
- Konum servislerini açın
- Tarayıcı izinlerini kontrol edin
- Manuel koordinat girin

Yanlış Konum:
- Tekrar konum alın
- Manuel koordinat girin
- Destek ekibi ile görüşün

Konum Görünmüyor:
- Sayfayı yenileyin
- Çıkış yapıp girin
- Önbelleği temizleyin

Önemli Notlar:
- Konum olmadan sipariş oluşturamazsınız
- Yanlış konum kurye sorunlarına yol açar
- Konum tüm siparişlerde otomatik kullanılır
- Gizlilik: Sadece atanan kurye görür`,
    relatedArticles: ['f001', 'f007', 'f010', 'f011']
  },
  {
    id: 'f007',
    title: 'Ödeme Yöntemleri ve Komisyon',
    category: 'Ödemeler ve Ücretler',
    categoryId: 'payments-fees',
    role: 'flowerist',
    tags: ['ödeme', 'komisyon', 'fatura'],
    content: `Ödeme Sistemi ve Komisyon Yapısı

Ödeme Yöntemleri:

1. Kredi Kartı
- Tüm kartlar kabul edilir
- Anında onay
- 3D Secure güvenlik
- Taksit seçenekleri

2. Banka Havalesi
- Ücretsiz
- 1 iş günü içinde
- IBAN ile
- Dekont yükleme

3. Dijital Cüzdanlar
- Papara: Anında, %1 komisyon
- İninal: Anında, %1.5 komisyon
- Hızlı işlem

Komisyon Yapısı:

Platform Komisyonu:
- Teslimat ücretinden %15
- Aylık 100+ sipariş: %12
- Aylık 200+ sipariş: %10
- Yıllık anlaşma: %8

Örnek Hesaplama:
- Kurye ücreti: 100 TL
- Komisyon (%15): 15 TL
- Kuryeye ödenen: 85 TL
- Sizin ödediğiniz: 100 TL

Ödeme Zamanı:

Teslimat Tamamlandıktan Sonra:
- Kurye teslim eder
- Sistem onaylar
- Ödeme işlenir
- Kurye hesabına geçer

Ödeme Takvimi:
- Her Pazartesi toplu ödeme
- Minimum tutar yok
- Otomatik işlem
- Bildirim gönderilir

Fatura İşlemleri:

E-Fatura:
- Otomatik kesilir
- E-posta ile gönderilir
- Aylık toplam
- İndirilebilir PDF

Fatura Detayları:
- Sipariş numaraları
- Teslimat ücretleri
- Komisyon tutarları
- KDV dahil

Fatura Erişimi:
1. Ayarlar → Ödemeler
2. "Faturalarım" sekmesi
3. Ay seçin
4. İndir

Vergi ve Kesintiler:

KDV:
- %18 KDV dahil
- Faturada gösterilir
- Otomatik hesaplanır

Stopaj:
- Kurumsal hesaplar için
- %15 stopaj
- Faturada ayrı gösterilir

Vergi Beyanı:
- Yıllık gelir beyanı
- Tüm faturalar kayıtlı
- Muhasebeci ile paylaşılabilir

Bakiye Yönetimi:

Bakiye Yükleme:
1. Ayarlar → Bakiye
2. "Bakiye Yükle" butonuna tıklayın
3. Tutarı girin
4. Ödeme yöntemini seçin
5. Onaylayın

Otomatik Yükleme:
- Bakiye 50 TL altına düşünce
- Otomatik 200 TL yükleme
- Kredi kartından çekim
- Bildirim gönderilir

Bakiye Kullanımı:
- Teslimat ödemeleri
- İptal cezaları
- Ek hizmetler
- Reklam ödemeleri

Ödeme Sorunları:

Kart Reddedildi:
- Kart limitini kontrol edin
- 3D Secure şifresini girin
- Başka kart deneyin
- Banka ile görüşün

Ödeme Alınamadı:
- Bakiyeyi kontrol edin
- Ödeme yöntemini güncelleyin
- Destek ekibi ile görüşün

Yanlış Tutar:
- Faturayı kontrol edin
- Sipariş detaylarını inceleyin
- İtiraz edin
- 7 gün içinde çözüm

Kampanyalar ve İndirimler:

Yeni Üye:
- İlk 10 sipariş %50 komisyon indirimi
- İlk ay ücretsiz
- Hoş geldin bonusu

Sadakat Programı:
- Her 100 sipariş: 100 TL bonus
- Yıllık anlaşma: %20 indirim
- Referans bonusu: 50 TL

Özel Günler:
- Sevgililer Günü: %30 indirim
- Anneler Günü: %25 indirim
- Yılbaşı: %20 indirim

Destek:
Ödeme konusunda yardım:
- Telefon: 0850 XXX XX XX
- E-posta: odeme@cicekkurye.com
- Canlı destek: 7/24`,
    relatedArticles: ['f003', 'f008', 'f009', 'f012']
  },
  {
    id: 'f008',
    title: 'Sipariş Takibi ve Durum Güncellemeleri',
    category: 'Sipariş Yönetimi',
    categoryId: 'order-management',
    role: 'flowerist',
    tags: ['takip', 'durum', 'bildirim'],
    content: `Sipariş Takip Sistemi

Sipariş Durumları:

1. Teklif Bekleniyor
- Sipariş oluşturuldu
- Kuryeler görüyor
- Teklifler bekleniyor
- İptal edilebilir (ücretsiz)

2. Teklifler Geldi
- X adet teklif var
- Teklifleri görüntüleyin
- Karşılaştırın
- Kurye seçin

3. Kurye Atandı
- Kurye kabul etti
- Dükkanınıza geliyor
- Tahmini varış süresi
- İletişim bilgileri

4. Ürün Alındı
- Kurye ürünü aldı
- Müşteriye gidiyor
- Canlı konum takibi
- Teslimat süresi

5. Teslim Edildi
- Teslimat tamamlandı
- Müşteri aldı
- Ödeme yapıldı
- Değerlendirme yapılabilir

6. İptal Edildi
- Sipariş iptal edildi
- İptal nedeni
- İptal ücreti
- Yeni sipariş oluşturulabilir

Bildirimler:

Anlık Bildirimler:
- Teklif geldi
- Kurye atandı
- Ürün alındı
- Teslimat tamamlandı
- İptal edildi

Bildirim Ayarları:
1. Ayarlar → Bildirimler
2. Bildirim türlerini seçin
3. Ses/Titreşim ayarı
4. Kaydet

E-posta Bildirimleri:
- Günlük özet
- Haftalık rapor
- Önemli güncellemeler
- Kampanya duyuruları

SMS Bildirimleri:
- Acil durumlar
- Kurye gelmedi
- Teslimat tamamlandı
- Ödeme hatırlatmaları

Canlı Konum Takibi:

Nasıl Çalışır:
- Kurye ürünü aldıktan sonra
- Haritada canlı konum
- Tahmini varış süresi
- Rota bilgisi

Konum Görüntüleme:
1. Sipariş detaylarını açın
2. "Kuryeyi Takip Et" butonuna tıklayın
3. Harita açılır
4. Canlı konum görünür

Gizlilik:
- Sadece aktif sipariş
- Teslimat sonrası kapanır
- Kurye onayı ile
- Güvenli bağlantı

Sipariş Geçmişi:

Geçmiş Siparişler:
- Tüm siparişleriniz
- Tarih sıralı
- Filtreleme seçenekleri
- Detaylı görüntüleme

Filtreleme:
- Tarihe göre
- Duruma göre
- Kuryeye göre
- Tutara göre

Arama:
- Sipariş numarası
- Müşteri adı
- Kurye adı
- Adres

Raporlama:

Günlük Rapor:
- Toplam sipariş
- Tamamlanan
- İptal edilen
- Toplam gelir

Haftalık Rapor:
- Sipariş trendi
- En çok sipariş günü
- Ortalama teslimat süresi
- Kurye performansı

Aylık Rapor:
- Detaylı analiz
- Gelir-gider
- Komisyon tutarları
- Karşılaştırma

Rapor İndirme:
1. Raporlar sayfasına gidin
2. Tarih aralığı seçin
3. Rapor türünü seçin
4. Excel/PDF indir

Müşteri İletişimi:

Müşteri Bilgileri:
- Sipariş detaylarında
- Telefon numarası
- Teslimat adresi
- Özel notlar

İletişim Yöntemleri:
- Telefon araması
- SMS gönderme
- Uygulama mesajı
- E-posta

İletişim Zamanı:
- Sipariş onayı
- Kurye atandı
- Gecikme durumu
- Teslimat öncesi

Sorun Bildirimi:

Sorun Türleri:
- Kurye gelmedi
- Kurye geç kaldı
- Ürün hasarlı
- Müşteri şikayeti
- Teknik sorun

Bildirim Süreci:
1. Sipariş detaylarını açın
2. "Sorun Bildir" butonuna tıklayın
3. Sorun türünü seçin
4. Detay yazın
5. Fotoğraf ekleyin
6. Gönder

Destek Yanıtı:
- 15 dakika içinde
- Çözüm önerisi
- Takip numarası
- Geri bildirim

İpuçları:
- Bildirimleri açık tutun
- Düzenli kontrol edin
- Müşteri ile iletişimde kalın
- Sorunları hemen bildirin`,
    relatedArticles: ['f001', 'f002', 'f004', 'f009']
  },
  {
    id: 'f009',
    title: 'Envanter ve Stok Yönetimi',
    category: 'Dükkan Yönetimi',
    categoryId: 'store-management',
    role: 'flowerist',
    tags: ['envanter', 'stok', 'ürün'],
    content: `Envanter Yönetim Sistemi

Envanter Ekleme:

Yeni Ürün Ekleme:
1. Envanter sayfasına gidin
2. "Yeni Ürün" butonuna tıklayın
3. Ürün bilgilerini girin
4. Fotoğraf yükleyin
5. Stok miktarını belirleyin
6. Kaydet

Ürün Bilgileri:
- Ürün adı
- Kategori
- Açıklama
- Birim fiyat
- Stok miktarı
- Minimum stok seviyesi

Toplu Ürün Ekleme:
- Excel dosyası yükleyin
- Şablon indirin
- Doldur ve yükle
- Otomatik işlem

Stok Takibi:

Stok Durumu:
- Mevcut stok
- Minimum stok
- Kritik stok uyarısı
- Stok hareketi

Stok Güncelleme:
1. Ürün seçin
2. "Stok Güncelle"
3. Yeni miktarı girin
4. Kaydet

Otomatik Stok Düşme:
- Sipariş oluşturulunca
- Otomatik düşer
- İptal edilince geri eklenir
- Gerçek zamanlı

Stok Uyarıları:

Kritik Stok:
- Minimum seviyenin altında
- Kırmızı uyarı
- Bildirim gönderilir
- Sipariş önerisi

Stok Bitti:
- Sıfır stok
- Ürün pasif olur
- Sipariş oluşturulamaz
- Tedarikçi bildirimi

Stok Fazlası:
- Maksimum seviye aşıldı
- Sarı uyarı
- İndirim önerisi
- Kampanya fırsatı

Kategori Yönetimi:

Kategori Oluşturma:
- Güller
- Orkideler
- Buketler
- Aranjmanlar
- Saksı Çiçekleri

Kategori Özellikleri:
- Kategori adı
- Açıklama
- Fotoğraf
- Sıralama

Alt Kategoriler:
- Ana kategori altında
- Detaylı sınıflandırma
- Kolay arama
- Filtreleme

Fiyatlandırma:

Fiyat Belirleme:
- Maliyet + Kar marjı
- Piyasa araştırması
- Rekabet analizi
- Sezonluk fiyatlar

Fiyat Güncelleme:
1. Ürün seçin
2. "Fiyat Güncelle"
3. Yeni fiyatı girin
4. Geçerlilik tarihi
5. Kaydet

Toplu Fiyat Güncelleme:
- Kategori bazlı
- Yüzde artış/azalış
- Tarih aralığı
- Otomatik uygulama

İndirim ve Kampanyalar:

İndirim Türleri:
- Yüzde indirim
- Tutar indirimi
- 2 al 1 öde
- Hediye ürün

Kampanya Oluşturma:
1. Kampanyalar sayfası
2. "Yeni Kampanya"
3. Kampanya detayları
4. Ürün seçimi
5. Tarih aralığı
6. Yayınla

Kampanya Takibi:
- Satış istatistikleri
- Kampanya performansı
- Kar/zarar analizi
- Müşteri tepkisi

Tedarikçi Yönetimi:

Tedarikçi Ekleme:
- Tedarikçi adı
- İletişim bilgileri
- Ürün kategorileri
- Ödeme koşulları

Sipariş Verme:
1. Tedarikçi seçin
2. Ürün seçin
3. Miktar belirleyin
4. Sipariş oluştur

Tedarikçi Değerlendirme:
- Teslimat süresi
- Ürün kalitesi
- Fiyat uygunluğu
- İletişim kalitesi

Raporlama:

Stok Raporu:
- Mevcut stoklar
- Stok değeri
- Kritik stoklar
- Stok hareketi

Satış Raporu:
- En çok satanlar
- Az satanlar
- Kategori bazlı
- Dönemsel analiz

Kar/Zarar Raporu:
- Ürün bazlı karlılık
- Kategori karlılığı
- Toplam kar/zarar
- Trend analizi

İpuçları:
- Düzenli stok sayımı yapın
- Minimum stok seviyelerini doğru belirleyin
- Sezonluk ürünleri takip edin
- Tedarikçi ilişkilerini güçlendirin
- Fiyatları piyasaya göre ayarlayın`,
    relatedArticles: ['f007', 'f010', 'f011', 'f012']
  },
  {
    id: 'f010',
    title: 'Çalışma Saatleri ve Tatil Ayarları',
    category: 'Dükkan Ayarları',
    categoryId: 'shop-settings',
    role: 'flowerist',
    tags: ['çalışma', 'saat', 'tatil'],
    content: `Çalışma Saatleri Yönetimi

Çalışma Saatleri Ayarlama:

Günlük Çalışma Saatleri:
1. Ayarlar → Çalışma Saatleri
2. Her gün için ayrı ayar
3. Açılış saati
4. Kapanış saati
5. Kaydet

Örnek Ayar:
- Pazartesi: 09:00 - 19:00
- Salı: 09:00 - 19:00
- Çarşamba: 09:00 - 19:00
- Perşembe: 09:00 - 19:00
- Cuma: 09:00 - 19:00
- Cumartesi: 10:00 - 18:00
- Pazar: Kapalı

Öğle Arası:
- Öğle arası eklenebilir
- Örnek: 13:00 - 14:00
- Bu saatte sipariş alınmaz
- Bildirim gönderilir

Esnek Çalışma:
- Farklı günler farklı saatler
- Sezonluk değişiklikler
- Özel günler
- Acil kapatma

Tatil Günleri:

Resmi Tatiller:
- Otomatik eklenir
- Yıllık tatil takvimi
- Güncellenebilir
- Bildirim gönderilir

Özel Tatiller:
1. Tatiller sayfasına gidin
2. "Yeni Tatil" ekle
3. Tarih seçin
4. Açıklama yazın
5. Kaydet

Tatil Türleri:
- Resmi tatil
- Özel tatil
- Hastalık
- Acil durum
- Stok yenileme

Tatil Bildirimi:
- Müşterilere bildirim
- Kuryeler bilgilendirilir
- Sipariş alınmaz
- Alternatif tarih önerilir

Acil Kapatma:

Hızlı Kapatma:
1. Ana sayfa
2. "Acil Kapat" butonu
3. Neden seçin
4. Onaylayın

Kapatma Nedenleri:
- Hastalık
- Acil durum
- Stok bitti
- Teknik sorun
- Hava koşulları

Otomatik İşlemler:
- Bekleyen siparişler bilgilendirilir
- Yeni sipariş alınmaz
- Kuryeler bilgilendirilir
- Müşterilere bildirim

Yeniden Açılış:
- "Dükkanı Aç" butonu
- Normal çalışmaya dön
- Bildirim gönderilir
- Sipariş alınmaya başlanır

Sezonluk Ayarlar:

Yaz Sezonu:
- Uzun çalışma saatleri
- Daha fazla sipariş
- Ekstra personel
- Stok artırımı

Kış Sezonu:
- Kısa çalışma saatleri
- Az sipariş
- Maliyet düşürme
- Stok azaltma

Özel Günler:
- Sevgililer Günü: 24 saat açık
- Anneler Günü: Erken açılış
- Yılbaşı: Geç kapanış
- Bayramlar: Özel saatler

Bildirim Yönetimi:

Müşteri Bildirimleri:
- Kapalı olduğunuzda
- Açılış saati yaklaştığında
- Tatil dönüşü
- Özel günler

Kurye Bildirimleri:
- Çalışma saatleri değişikliği
- Acil kapatma
- Tatil günleri
- Yeniden açılış

Otomatik Mesajlar:
- "Şu anda kapalıyız"
- "Yarın saat X'te açılıyoruz"
- "Tatildeyiz, X tarihinde döneceğiz"
- "Acil durum, en kısa sürede açılacağız"

Çalışma İstatistikleri:

Çalışma Raporu:
- Toplam çalışma saati
- Kapalı kalınan süreler
- Tatil günleri
- Verimlilik analizi

Sipariş Dağılımı:
- Saatlere göre sipariş
- Yoğun saatler
- Boş saatler
- Optimizasyon önerileri

Gelir Analizi:
- Saatlere göre gelir
- Günlere göre gelir
- Sezonluk karşılaştırma
- Trend analizi

İpuçları:
- Gerçekçi çalışma saatleri belirleyin
- Öğle arası ekleyin
- Tatilleri önceden planlayın
- Müşterileri bilgilendirin
- İstatistikleri takip edin
- Yoğun saatlerde ekstra personel`,
    relatedArticles: ['f006', 'f008', 'f011', 'f012']
  },
  {
    id: 'f011',
    title: 'Müşteri Yorumları ve Değerlendirmeler',
    category: 'Dükkan Yönetimi',
    categoryId: 'store-management',
    role: 'flowerist',
    tags: ['yorum', 'değerlendirme', 'puan'],
    content: `Müşteri Değerlendirme Sistemi

Değerlendirme Alma:

Otomatik İstek:
- Teslimat tamamlandıktan sonra
- Müşteriye bildirim gönderilir
- 24 saat içinde değerlendirme
- Hatırlatma mesajı

Değerlendirme Kriterleri:
- Ürün kalitesi (5 yıldız)
- Paketleme (5 yıldız)
- Teslimat süresi (5 yıldız)
- Genel memnuniyet (5 yıldız)
- Yorum (opsiyonel)

Yorum Görüntüleme:
1. Profil → Değerlendirmeler
2. Tüm yorumlar
3. Filtreleme seçenekleri
4. Detaylı görüntüleme

Yorum Yanıtlama:

Yanıt Verme:
1. Yorum seçin
2. "Yanıtla" butonuna tıklayın
3. Yanıtınızı yazın
4. Gönder

Yanıt İpuçları:
- Teşekkür edin
- Profesyonel olun
- Sorunu kabul edin
- Çözüm önerin
- Kısa ve öz yazın

Olumsuz Yorumlara Yanıt:
- Sakin kalın
- Özür dileyin
- Açıklama yapın
- Çözüm sunun
- Özel mesaj gönderin

Puan Sistemi:

Puan Hesaplama:
- Tüm değerlendirmelerin ortalaması
- 5 üzerinden puan
- Otomatik güncelleme
- Profilde görünür

Puan Etkileri:
- 4.5+ puan: Öne çıkar
- 4.0-4.5: Normal
- 3.5-4.0: Uyarı
- 3.5 altı: İnceleme

Puan Artırma:
- Kaliteli ürün
- Hızlı teslimat
- İyi paketleme
- Müşteri iletişimi
- Sorun çözme

Şikayet Yönetimi:

Şikayet Türleri:
- Ürün kalitesi
- Geç teslimat
- Yanlış ürün
- Hasar
- İletişim sorunu

Şikayet Çözümü:
1. Şikayeti dinleyin
2. Özür dileyin
3. Sorunu anlayın
4. Çözüm sunun
5. Takip edin

Kompanzasyon:
- İndirim kuponu
- Ücretsiz teslimat
- Hediye ürün
- Para iadesi
- Yeni sipariş

İtiraz Süreci:

Haksız Değerlendirme:
- İtiraz edebilirsiniz
- Destek ekibi inceler
- Kanıt sunun
- 7 gün içinde sonuç

İtiraz Nedenleri:
- Yanlış bilgi
- Hakaret
- Spam
- Rakip sabotajı
- Gerçek dışı iddia

İtiraz Süreci:
1. Yorum seçin
2. "İtiraz Et" butonuna tıklayın
3. Neden seçin
4. Açıklama yazın
5. Kanıt ekleyin
6. Gönder

Değerlendirme Raporları:

Aylık Rapor:
- Toplam değerlendirme
- Ortalama puan
- Yorum sayısı
- Trend analizi

Kategori Bazlı:
- Ürün kalitesi puanı
- Paketleme puanı
- Teslimat puanı
- Genel memnuniyet

Karşılaştırma:
- Önceki ay ile
- Rakiplerle
- Sektör ortalaması
- Hedef belirleme

İpuçları:
- Tüm yorumlara yanıt verin
- Olumsuz yorumları fırsata çevirin
- Müşteri memnuniyetini önceliklendirin
- Düzenli iyileştirme yapın
- İstatistikleri takip edin`,
    relatedArticles: ['f008', 'f009', 'f010', 'f012']
  },
  {
    id: 'f012',
    title: 'Güvenlik ve Hesap Koruması',
    category: 'Dükkan Ayarları',
    categoryId: 'shop-settings',
    role: 'flowerist',
    tags: ['güvenlik', 'şifre', 'hesap'],
    content: `Hesap Güvenliği Rehberi

Şifre Güvenliği:

Güçlü Şifre:
- En az 8 karakter
- Büyük ve küçük harf
- Rakam içermeli
- Özel karakter (!@#$%)
- Tahmin edilemez

Şifre Değiştirme:
1. Ayarlar → Güvenlik
2. "Şifre Değiştir"
3. Mevcut şifreyi girin
4. Yeni şifre belirleyin
5. Onaylayın

Şifre Hatırlatma:
- Şifremi unuttum
- E-posta ile kod
- SMS ile kod
- Yeni şifre oluştur

İki Faktörlü Doğrulama:

Aktifleştirme:
1. Ayarlar → Güvenlik
2. "İki Faktörlü Doğrulama"
3. Telefon numarası ekle
4. Doğrulama kodu al
5. Aktifleştir

Giriş Süreci:
- Şifre girin
- SMS kodu gelir
- Kodu girin
- Giriş yapın

Yedek Kodlar:
- 10 adet yedek kod
- Telefon erişimi yoksa
- Güvenli yerde saklayın
- Tek kullanımlık

Oturum Yönetimi:

Aktif Oturumlar:
- Tüm cihazları görün
- Konum bilgisi
- Son aktivite
- Cihaz türü

Oturum Kapatma:
1. Ayarlar → Oturumlar
2. Cihaz seçin
3. "Oturumu Kapat"
4. Onaylayın

Tüm Oturumları Kapat:
- Şüpheli aktivite varsa
- Cihaz kaybında
- Şifre değişikliğinde
- Güvenlik önlemi

Bildirim Ayarları:

Güvenlik Bildirimleri:
- Yeni cihaz girişi
- Şifre değişikliği
- Ödeme işlemi
- Şüpheli aktivite

Bildirim Kanalları:
- E-posta
- SMS
- Push bildirimi
- Uygulama içi

Bildirim Sıklığı:
- Anında
- Günlük özet
- Haftalık özet
- Kapalı (önerilmez)

Veri Güvenliği:

Kişisel Veriler:
- Şifreli saklanır
- SSL bağlantı
- Güvenli sunucular
- KVKK uyumlu

Ödeme Bilgileri:
- PCI DSS sertifikalı
- Kart bilgisi saklanmaz
- 3D Secure
- Tokenizasyon

Yedekleme:
- Otomatik yedekleme
- Günlük yedek
- Bulut depolama
- Geri yükleme

Şüpheli Aktivite:

Uyarı İşaretleri:
- Bilinmeyen cihaz girişi
- Farklı konum
- Olağandışı sipariş
- Yüksek tutarlı işlem

Yapılacaklar:
1. Hemen şifre değiştirin
2. Tüm oturumları kapatın
3. Destek ekibini arayın
4. İşlemleri kontrol edin
5. Banka ile görüşün

Hesap Dondurma:
- Geçici dondurma
- Şüpheli aktivite
- Destek ekibi ile
- Yeniden aktifleştirme

Hesap Silme:

Silme Süreci:
1. Ayarlar → Hesap
2. "Hesabı Sil"
3. Neden seçin
4. Şifre girin
5. Onaylayın

Silme Sonrası:
- Tüm veriler silinir
- 30 gün içinde geri alınabilir
- Sonra kalıcı silme
- E-posta onayı

Geri Alma:
- 30 gün içinde
- Destek ekibi ile
- Kimlik doğrulama
- Hesap geri yüklenir

İpuçları:
- Güçlü şifre kullanın
- İki faktörlü doğrulama açın
- Düzenli şifre değiştirin
- Şüpheli aktiviteyi bildirin
- Oturumları kontrol edin
- Güvenlik güncellemelerini takip edin`,
    relatedArticles: ['f006', 'f007', 'f010', 'f011']
  }
];

// ==================== COURIER ARTICLES ====================

export const courierArticles: HelpArticle[] = [
  {
    id: 'c001',
    title: 'Sipariş Alma ve Teklif Verme',
    category: 'Sipariş Alma',
    categoryId: 'order-pickup',
    role: 'courier',
    tags: ['sipariş', 'teklif', 'kabul'],
    content: `Sipariş Alma Rehberi

Müsait Siparişler:

Sipariş Görüntüleme:
1. Ana menüden "Müsait Siparişler"
2. Size uygun mesafedeki siparişler
3. Mesafe filtresi kullanın
4. Detayları görüntüleyin

Sipariş Bilgileri:
- Çiçekçi adı ve konumu
- Müşteri adresi
- Teslimat mesafesi
- Maksimum kurye ücreti
- Teslimat saati
- Ürün detayları

Mesafe Filtresi:
- 0-5 km
- 5-10 km
- 10-20 km
- 20+ km
- Özel mesafe

Sipariş Detayları:

Detay Görüntüleme:
1. Sipariş kartında "Detay" butonuna tıklayın
2. Tüm bilgileri görün
3. Ürün fotoğraflarını inceleyin
4. Yol tarifini kontrol edin

Çiçekçi Bilgileri:
- Dükkan adı
- Adres
- Telefon
- Puan
- Mesafe

Müşteri Bilgileri:
- Ad soyad
- Telefon
- Teslimat adresi
- Özel notlar
- Teslimat saati

Ürün Bilgileri:
- Ürün adı
- Açıklama
- Adet
- Fotoğraflar
- Özel talepler

Teklif Verme:

İki Seçenek:

1. Kabul Et:
- Maksimum ücreti kabul ederek hemen alın
- Tek tıkla sipariş sizin
- Hızlı işlem
- Rekabet yok

2. Teklif Ver:
- İstediğiniz tutarı teklif edin
- Daha düşük veya yüksek olabilir
- Çiçekçi değerlendirir
- Rekabetçi

Teklif Tutarı Belirleme:

Hızlı Seçim Butonları:
- %60: Maksimum ücretin %60'ı
- %70: Maksimum ücretin %70'i
- %80: Maksimum ücretin %80'i
- %90: Maksimum ücretin %90'ı
- Maks: Maksimum ücreti kabul
- +%20: Maksimum ücretin %120'si
- +%50: Maksimum ücretin %150'si
- +%100: Maksimum ücretin %200'ü

Manuel Giriş:
- İstediğiniz tutarı yazın
- Limit yok
- Gerçekçi olun
- Rekabeti düşünün

Tahmini Süre:

Teslimat Süresi:
- Gerçekçi süre verin
- Trafik durumunu hesaba katın
- Dükkan mesafesi + Müşteri mesafesi
- Ürün alma süresi ekleyin

Süre Örnekleri:
- 0-5 km: 15-30 dakika
- 5-10 km: 30-45 dakika
- 10-20 km: 45-60 dakika
- 20+ km: 60+ dakika

Hızlı Teslimat Avantajı:
- Çiçekçiler hızlı teslimatı tercih eder
- Daha yüksek puan
- Daha çok sipariş
- İyi itibar

Kurye Mesajı:

Özel Mesaj (Opsiyonel):
- Çiçekçiye mesaj ekleyin
- Maksimum 200 karakter
- Profesyonel olun
- Avantajlarınızı vurgulayın

Mesaj Örnekleri:
- "Hızlı teslimat garantisi"
- "Deneyimli kurye, 500+ teslimat"
- "Özel taşıma ekipmanım var"
- "Bölgeyi çok iyi biliyorum"

Teklif Gönderme:

Son Kontrol:
- Teklif tutarını kontrol edin
- Teslimat süresini kontrol edin
- Mesajınızı okuyun
- Onaylayın

Teklif Sonrası:
- Çiçekçi değerlendirecek
- Bildirim alırsınız
- Kabul edilirse sipariş sizin
- Reddedilirse başka sipariş arayın

Teklif Stratejileri:

Düşük Teklif:
- Daha çok kabul edilir
- Rekabette öne çıkar
- Kazanç düşük
- Hacim yüksek

Yüksek Teklif:
- Az kabul edilir
- Uzak mesafeler için
- Kazanç yüksek
- Hacim düşük

Dengeli Teklif:
- Orta seviye
- Makul kazanç
- İyi kabul oranı
- Sürdürülebilir

Acil Siparişler:
- Hızlı teklif verin
- Biraz yüksek teklif
- Hızlı teslimat vaat edin
- Öncelikli değerlendirilir

İpuçları:
- Mesafeyi iyi hesaplayın
- Trafik durumunu düşünün
- Gerçekçi süre verin
- Rekabeti göz önünde bulundurun
- Deneyiminizi vurgulayın
- Hızlı teklif verin`,
    relatedArticles: ['c002', 'c003', 'c004', 'c010']
  },
  {
    id: 'c002',
    title: 'Teslimat Süreci Adım Adım',
    category: 'Teslimat Süreci',
    categoryId: 'delivery-process',
    role: 'courier',
    tags: ['teslimat', 'süreç', 'adım'],
    content: `Teslimat Süreci Detaylı Rehber

ADIM 1: Dükkanı Bulma

Yol Tarifi:
1. Sipariş detaylarında "Dükkan Yol Tarifi"
2. Google Haritalar açılır
3. En hızlı rotayı seçin
4. Yola çıkın

Dükkan Bilgileri:
- Dükkan adı
- Açık adres
- Telefon numarası
- Çalışma saatleri
- Özel notlar

İletişim:
- Bulamıyorsanız arayın
- Yol tarifi isteyin
- Tahmini varış sürenizi bildirin

ADIM 2: Ürünü Teslim Alma

Konum Kontrolü:
- Dükkan konumuna 100m içinde yaklaşın
- "Ürünü Teslim Aldım" butonu aktif olur
- Daha uzaktaysanız buton pasif kalır

Ürün Kontrolü:
Kontrol edilmesi gerekenler:
- Ürün sayısı doğru mu?
- Paketleme sağlam mı?
- Kart/mesaj var mı?
- Özel talimat var mı?
- Hasar var mı?

Fotoğraf Çekme:
- Hasarlı ürün varsa hemen fotoğraf çekin
- Paketleme sorununu belgeleyin
- Dükkan sahibi ile görüşün
- Uygulamada "Sorun Bildir"

Teslim Alma Onayı:
1. "Ürünü Teslim Aldım" butonuna tıklayın
2. Sistem kaydeder
3. Müşteri yol tarifi aktif olur
4. Teslimat başlar

ADIM 3: Müşteriye Gidiş

Yol Tarifi:
1. "Müşteri Yol Tarifi" butonuna tıklayın
2. Google Haritalar açılır
3. En hızlı rotayı seçin
4. Canlı konum paylaşımı başlar

Canlı Konum:
- Çiçekçi konumunuzu görür
- Müşteri takip edebilir
- Tahmini varış süresi güncellenir
- Güvenli bağlantı

Müşteri İletişimi:
- Yola çıktığınızda müşteriyi arayın
- Tahmini varış süresini bildirin
- Özel talimatları sorun
- Telefon numarasını kaydedin

ADIM 4: Müşteriye Teslimat

Varış:
- Müşteri adresine vardığınızda
- Kapı numarasını kontrol edin
- Zil çalın veya arayın
- Müşteriyi bekleyin

Teslimat:
1. Müşteriye ürünü gösterin
2. Hasar kontrolü yaptırın
3. Teslim alındı onayı
4. Uygulamada "Teslim Edildi" butonuna tıklayın

Fotoğraf:
- Teslimat fotoğrafı çekin (opsiyonel)
- Müşteri ile birlikte
- Ürün teslim edilmiş halde
- Kanıt olarak saklanır

Ödeme:
- Ödeme otomatik işlenir
- Hesabınıza geçer
- Bildirim alırsınız
- Fatura kesilir

ADIM 5: Teslimat Sonrası

Değerlendirme:
- Müşteri sizi değerlendirir
- Çiçekçi sizi değerlendirir
- Puanınız güncellenir
- Yorum yazabilirler

Kazanç:
- Teslimat ücreti hesabınıza geçer
- Her Pazartesi ödeme
- Minimum 100 TL
- Otomatik işlem

Sonraki Sipariş:
- Yeni siparişlere bakın
- Teklif verin
- Kazancınızı artırın

Özel Durumlar:

Müşteri Evde Yok:

1. İletişim:
- Müşteriyi arayın (2-3 kez)
- SMS gönderin
- 10 dakika bekleyin

2. Alternatif Çözümler:
- Komşuya bırakma (müşteri onayı ile)
- Kapıcıya teslim (müşteri onayı ile)
- Çiçekçi ile görüşün

3. Teslim Edilemezse:
- "Müşteri Bulunamadı" seçeneğini işaretleyin
- Ürünü çiçekçiye geri götürün
- Teslimat ücretiniz tam ödenir
- Ceza yok

Adres Bulunamıyor:

1. Kontrol:
- Adresi tekrar okuyun
- Google Haritalar'da arayın
- Yakındaki işyerlerini sorun

2. İletişim:
- Müşteriyi arayın
- Tarif isteyin
- Yakın nokta belirleyin

3. Çözüm:
- Müşteri ile buluşma noktası
- Detaylı tarif
- Çiçekçi ile görüşün

Ürün Hasarlandı:

1. Hemen:
- Fotoğraf çekin
- Müşteriye gösterin
- Çiçekçiyi arayın

2. Bildirim:
- "Hasar Bildirimi" yapın
- Fotoğrafları yükleyin
- Açıklama yazın

3. Çözüm:
- Destek ekibi devreye girer
- Yeni ürün gönderilir
- Sizin sorumluluğunuz belirlenir

Trafik/Gecikme:

1. Bilgilendirme:
- Müşteriyi arayın
- Yeni tahmini süre verin
- Özür dileyin

2. Çiçekçi:
- Çiçekçiyi bilgilendirin
- Neden açıklayın
- Tahmini süre verin

3. Uygulama:
- "Gecikme Bildirimi" yapın
- Neden seçin
- Ceza uygulanmaz

İpuçları:
- Zamanında hareket edin
- Müşteri ile iletişimde kalın
- Ürünleri özenle taşıyın
- Profesyonel davranın
- Sorunları hemen bildirin`,
    relatedArticles: ['c001', 'c003', 'c005', 'c006']
  },
  {
    id: 'c003',
    title: 'Kaza ve Acil Durum Prosedürü',
    category: 'Kaza ve Sorunlar',
    categoryId: 'accidents',
    role: 'courier',
    tags: ['kaza', 'acil', 'sigorta'],
    content: `Kaza ve Acil Durum Rehberi

Acil Durum Adımları:

1. Güvenlik Öncelikli:
- Kendinizin güvenliğini sağlayın
- Çevrenizin güvenliğini sağlayın
- Güvenli bir yere çekilin
- Gerekirse 112'yi arayın

2. İlk Yardım:
- Yaralı varsa ilk yardım
- Ambulans çağırın
- Sakin kalın
- Panik yapmayın

3. Kaza Yeri:
- Fotoğraf çekin (en az 5 fotoğraf)
- Video çekin
- Tanık bilgilerini alın
- Plaka numaralarını not edin

Uygulama Bildirimi:

Kaza Bildirimi:
1. Profil → Acil Durum
2. "Kaza Bildirimi" butonuna tıklayın
3. Kaza türünü seçin
4. Fotoğrafları yükleyin
5. Detaylı açıklama yazın
6. Konum bilgisi ekleyin
7. Gönder

Kaza Türleri:
- Trafik kazası
- Düşme
- Çarpma
- Ürün hasarı
- Araç arızası
- Sağlık sorunu

Destek Ekibi:
- 5 dakika içinde sizi arayacak
- Gerekli yönlendirmeyi yapacak
- Alternatif kurye ayarlayacak
- Tüm süreci yönetecek

İletişim:

Müşteri İletişimi:
1. Müşteriyi hemen arayın
2. Durumu açıklayın
3. Özür dileyin
4. Yeni teslimat süresi verin
5. Alternatif kurye bilgisi

Çiçekçi İletişimi:
1. Çiçekçiyi bilgilendirin
2. Kaza detaylarını anlatın
3. Ürün durumunu bildirin
4. Destek ekibi ile koordinasyon

Destek Hattı:
- 0850 XXX XX XX
- 7/24 aktif
- Acil durum öncelikli
- Hızlı çözüm

Sigorta Kapsamı:

Kapsam:
- Tüm teslimat süreci
- Kaza, hasar, yaralanma
- Maksimum 50.000 TL teminat
- Ürün hasarı dahil

Kapsanan Durumlar:
- Trafik kazası
- Düşme/çarpma
- Ürün hasarı
- Üçüncü şahıs hasarı
- Sağlık giderleri

Kapsam Dışı:
- Kasıtlı hasar
- Alkol/uyuşturucu etkisi
- Ehliyetsiz sürüş
- Trafik kuralı ihlali

Hasar Tazminatı:

Başvuru Süreci:
1. Kaza bildirimi yapın
2. Tüm belgeleri toplayın
3. Sigorta formunu doldurun
4. Destek ekibine gönderin

Gerekli Belgeler:
- Kaza tutanağı
- Fotoğraflar
- Tanık ifadeleri
- Sağlık raporu (varsa)
- Hasar tespit raporu

Ödeme Süreci:
- Başvuru incelenir (3-5 iş günü)
- Onaylanan tazminat
- Hesabınıza yatırılır
- Fatura kesilir

Sipariş Durumu:

Kaza Sonrası:
- Sipariş otomatik iptal edilmez
- Alternatif kurye atanır
- Teslimat ücreti tam ödenir
- İptal cezası yoktur

Ürün Durumu:
- Hasarsız: Alternatif kurye teslim eder
- Hasarlı: Yeni ürün gönderilir
- Kayıp: Tam tazminat

Kurye Sorumluluğu:
- Kaza raporuna göre belirlenir
- Kusurlu değilseniz sorumluluk yok
- Kusurlu iseniz kısmi sorumluluk
- Sigorta kapsamında

Araç Arızası:

Arıza Bildirimi:
1. "Araç Arızası" seçeneğini işaretleyin
2. Arıza türünü belirtin
3. Fotoğraf ekleyin
4. Konum bilgisi

Çözüm:
- Çekici çağırın
- Alternatif araç bulun
- Destek ekibi yardımcı olur
- Teslimat ücreti ödenir

Önleme:
- Düzenli bakım yapın
- Araç kontrolü
- Yedek parça bulundurun
- Acil durum kiti

Sağlık Sorunu:

Ani Rahatsızlık:
1. Güvenli yere çekilin
2. 112'yi arayın
3. Destek ekibini arayın
4. Sipariş iptal edilir

Kronik Hastalık:
- Önceden bildirin
- Acil ilaçlarınızı yanınızda taşıyın
- Acil durum kartı
- Yakın bilgileri

Sigorta:
- Sağlık giderleri karşılanır
- Hastane masrafları
- İlaç giderleri
- İş göremezlik tazminatı

Önleme İpuçları:

Güvenli Sürüş:
- Trafik kurallarına uyun
- Hız limitine dikkat edin
- Dikkatli sürün
- Savunma sürüşü yapın

Araç Bakımı:
- Düzenli servis
- Lastik kontrolü
- Fren kontrolü
- Aydınlatma kontrolü

Kişisel Güvenlik:
- Kask takın
- Reflektör kullanın
- Görünür olun
- Dikkatli olun

Ürün Güvenliği:
- Sağlam taşıma çantası
- Ürünleri sabitleyin
- Dikkatli taşıyın
- Hızlı manevralardan kaçının

Acil Destek:
- Telefon: 0850 XXX XX XX
- E-posta: acil@cicekkurye.com
- 7/24 aktif
- Hızlı müdahale`,
    relatedArticles: ['c002', 'c004', 'c005', 'c008']
  },
  {
    id: 'c004',
    title: 'İptal İşlemleri ve Kurallar',
    category: 'İptal İşlemleri',
    categoryId: 'cancellation',
    role: 'courier',
    tags: ['iptal', 'ceza', 'kurallar'],
    content: `Sipariş İptal Rehberi

İptal Kuralları:

Kabul Sonrası İlk 5 Dakika:
- Ücretsiz iptal hakkı
- Ceza yok
- Teklif geri çekilir
- Çiçekçi bilgilendirilir

5-30 Dakika Arası:
- 10 TL iptal cezası
- Bakiyenizden kesilir
- Çiçekçi bilgilendirilir
- Sipariş yeniden açılır

Ürün Aldıktan Sonra:
- 50 TL iptal cezası
- Teslimat ücreti iade edilir
- Ürünü çiçekçiye geri götürmelisiniz
- Geri götürme ücreti ödenir

Teslimat Yolda:
- İptal mümkün değil
- Teslimatı tamamlamalısınız
- Alternatif: Müşteri ile görüşün
- Acil durum: Destek ekibi

İptal Nasıl Yapılır:

Adım 1: Sipariş Seçimi:
1. "Teslimatlarım" sayfasına gidin
2. İptal etmek istediğiniz siparişi seçin
3. "İptal Et" butonuna tıklayın

Adım 2: İptal Nedeni:
Zorunlu olarak bir neden seçin:
- Aracım arızalandı
- Kaza yaptım
- Hastalandım
- Acil durum
- Dükkanı bulamadım
- Ürünü alamadım
- Müşteriyi bulamadım
- Trafik çok yoğun
- Hava koşulları kötü
- Diğer

Adım 3: Detay Ekleme:
- İsteğe bağlı detay yazabilirsiniz
- Detay eklemek ceza indiriminde yardımcı olur
- Maksimum 300 karakter

Adım 4: Onaylama:
- İptal butonuna tıklayın
- İşlem geri alınamaz
- Çiçekçi otomatik bilgilendirilir
- Sipariş durumu "Pending" olur

İptal Sonrası:

Otomatik İşlemler:
- Sipariş durumu "Pending" olur
- Diğer kuryeler görebilir
- Çiçekçi yeni kurye bulur
- İptal kaydınız tutulur

Ceza Ödemesi:
- Bakiyenizden otomatik kesilir
- Bakiye yetersizse sonraki kazançtan
- Fatura kesilir
- E-posta ile bildirim

İptal Kaydı:
- Tüm iptaller kaydedilir
- Profil performansınızı etkiler
- Sık iptal uyarı alırsınız
- Hesap askıya alınabilir

Cezasız İptal Durumları:

Kaza (Belge ile):
- Kaza tutanağı
- Fotoğraflar
- Sağlık raporu
- Tam ceza muafiyeti

Hastalık (Rapor ile):
- Doktor raporu
- Hastane belgesi
- Acil servis kaydı
- Tam ceza muafiyeti

Araç Arızası (Fotoğraf ile):
- Arıza fotoğrafı
- Çekici fişi
- Servis belgesi
- Tam ceza muafiyeti

Çiçekçi Kusuru:
- Ürünü vermedi
- Dükkan kapalı
- Adres yanlış
- Tam ceza muafiyeti

Müşteri Kusuru:
- Adres bulunamadı (çiçekçi hatası)
- Müşteri iptal etti
- Müşteri evde yok (uzun süre)
- Kısmi ceza muafiyeti

İptal Etkileri:

Hesap Durumu:
- Ayda 3 iptal: Uyarı mesajı
- Ayda 5 iptal: Hesap incelemesi
- Ayda 10+ iptal: Hesap askıya alınabilir
- Sürekli iptal: Hesap kapatılabilir

Puan Sistemi:
- Her iptal puanınızı düşürür
- Düşük puan az teklif demektir
- Çiçekçiler sizi tercih etmez
- Kazanç azalır

Teklif Alma:
- Sık iptal teklif alma şansını azaltır
- Çiçekçiler güvenilir kuryeler tercih eder
- Yeni siparişlerde dezavantaj
- İtibar kaybı

İptal Önleme:

Sipariş Kabul Öncesi:
- Mesafeyi iyi hesaplayın
- Trafik durumunu kontrol edin
- Aracınızı kontrol edin
- Zamanınızı planlayın

Gerçekçi Teklif:
- Yapabileceğiniz işi alın
- Çok uzak siparişlerden kaçının
- Yoğun saatlerde dikkatli olun
- Hava durumunu kontrol edin

Hazırlık:
- Aracınızı bakımlı tutun
- Yedek parça bulundurun
- Acil durum planı yapın
- İletişim bilgilerini kaydedin

İtiraz Süreci:

Haksız Ceza:
- İtiraz edebilirsiniz
- Destek ekibi inceler
- Kanıt sunun
- 7 gün içinde sonuç

İtiraz Nedenleri:
- Kaza (belge ile)
- Hastalık (rapor ile)
- Araç arızası (fotoğraf ile)
- Çiçekçi/müşteri kusuru
- Sistem hatası

İtiraz Süreci:
1. İptal detaylarını açın
2. "İtiraz Et" butonuna tıklayın
3. Neden seçin
4. Açıklama yazın
5. Belge/fotoğraf ekleyin
6. Gönder

İtiraz Sonucu:
- 3-5 iş günü içinde
- Onaylanan itirazlar ceza iadesi
- Reddedilen itirazlar açıklama ile
- Tekrar itiraz hakkı

İpuçları:
- Gerçekçi teklif verin
- Aracınızı kontrol edin
- Yol durumunu değerlendirin
- Acele etmeyin
- Sorunları hemen bildirin
- Belge saklayın`,
    relatedArticles: ['c001', 'c002', 'c003', 'c007']
  },
  {
    id: 'c005',
    title: 'Ödeme Sistemi ve Kazanç Takibi',
    category: 'Ödemeler',
    categoryId: 'payments',
    role: 'courier',
    tags: ['ödeme', 'kazanç', 'para'],
    content: `Ödeme ve Kazanç Rehberi

Ödeme Süreci:

Teslimat Tamamlama:
1. Müşteriye teslim ettiğinizde
2. "Teslim Edildi" butonuna tıklayın
3. Sistem otomatik onaylar
4. Ödeme hesabınıza işlenir

Ödeme Onayı:
- Çiçekçi onayı (otomatik)
- Müşteri onayı (opsiyonel)
- Sistem onayı (otomatik)
- Fotoğraf kanıtı (opsiyonel)

Ödeme Zamanı:
- Her Pazartesi toplu ödeme
- Minimum ödeme tutarı: 100 TL
- 100 TL altı bir sonraki haftaya devredilir
- Otomatik işlem

Ödeme Yöntemleri:

1. Banka Havalesi:
- Ücretsiz
- 1 iş günü içinde
- IBAN ile
- Güvenli

2. Papara:
- Anında ödeme
- %1 komisyon
- Hızlı işlem
- Mobil cüzdan

3. İninal:
- Anında ödeme
- %1.5 komisyon
- Kart ile
- Yaygın kullanım

Ödeme Yöntemi Ekleme:
1. Ayarlar → Ödeme Yöntemleri
2. "Yeni Yöntem Ekle"
3. Yöntem seçin
4. Bilgileri girin
5. Doğrulama
6. Kaydet

Kazanç Takibi:

Kazançlarım Sayfası:

Günlük Kazanç:
- Bugünkü teslimatlar
- Toplam kazanç
- Teslimat sayısı
- Ortalama kazanç

Haftalık Detay:
- Her gün ayrı ayrı
- Toplam haftalık
- Grafik gösterimi
- Karşılaştırma

Aylık Toplam:
- Tüm teslimatlar
- Toplam kazanç
- Ortalama günlük
- Hedef karşılaştırma

Yıllık İstatistik:
- Aylık dağılım
- Trend analizi
- En iyi aylar
- Gelişim grafiği

Bekleyen Ödemeler:

Ödeme Bekleyenler:
- Tamamlanan teslimatlar
- Henüz ödenmemiş
- Tahmini ödeme tarihi
- Toplam bekleyen tutar

Ödeme Durumu:
- İşlemde: Onay bekleniyor
- Onaylandı: Ödeme hazır
- Ödendi: Hesabınıza geçti
- Sorunlu: Destek gerekli

Ödeme Takibi:
- Sipariş numarası ile
- Tarih ile
- Tutar ile
- Durum ile

Ödeme Geçmişi:

Tüm Ödemeler:
- Tarih sıralı
- Detaylı bilgi
- Fatura indirme
- Arama/filtreleme

Ödeme Detayları:
- Ödeme tarihi
- Ödeme tutarı
- Ödeme yöntemi
- Sipariş sayısı
- Kesintiler

Fatura:
- Otomatik kesilir
- E-posta ile gönderilir
- PDF indirilebilir
- Vergi beyanı için

Vergi ve Kesintiler:

Stopaj:
- %15 otomatik kesilir
- Gelir vergisi stopajı
- Faturada gösterilir
- Yıllık beyanatta mahsup

Komisyon:
- Platform komisyonu yok
- Sadece hızlı ödeme yöntemlerinde
- Papara: %1
- İninal: %1.5

Sigorta:
- Teslimat sigortası dahil
- Ek ücret yok
- Otomatik kapsam
- Tüm teslimatlar

Vergi Beyanı:
- Yıllık gelir beyanı
- Tüm faturalar kayıtlı
- Muhasebeci ile paylaşılabilir
- E-beyanname desteği

Kazanç Artırma:

Daha Fazla Sipariş:

Online Kalma:
- Daha uzun süre online
- Daha çok sipariş görürsünüz
- Hızlı teklif verin
- Aktif olun

Mesafe Filtresi:
- Geniş mesafe filtresi
- Daha çok sipariş
- Uzak mesafeler daha karlı
- Dengeli seçim

Hızlı Teklif:
- İlk teklif veren avantajlı
- Çiçekçiler hızlı yanıtı sever
- Bildirimler açık
- Hazır olun

Yüksek Puanlı Kurye:

Müşteri Memnuniyeti:
- Güler yüzlü olun
- Profesyonel davranın
- Temiz ve düzenli
- İyi iletişim

Zamanında Teslimat:
- Verdiğiniz süreye uyun
- Gecikmede bilgilendirin
- Hızlı teslimat
- Güvenilir olun

Ürün Güvenliği:
- Ürünleri özenle taşıyın
- Hasar vermeyin
- Sağlam paketleme
- Dikkatli sürüş

Stratejik Teklifler:

Acil Siparişler:
- Hızlı teklif verin
- Biraz yüksek teklif
- Hızlı teslimat vaat edin
- Öncelikli değerlendirilir

Yakın Mesafeler:
- Düşük teklif verin
- Hızlı teslimat
- Çok sipariş alın
- Hacim stratejisi

Yoğun Saatler:
- Aktif olun
- Çok sipariş var
- Rekabetçi teklif
- Hızlı karar

Kazanç Raporları:

Günlük Rapor:
- Teslimat sayısı
- Toplam kazanç
- Ortalama kazanç
- Hedef karşılaştırma

Haftalık Rapor:
- Günlük dağılım
- En iyi günler
- Trend analizi
- Gelişim

Aylık Rapor:
- Detaylı analiz
- Gelir-gider
- Vergi kesintileri
- Karşılaştırma

Yıllık Rapor:
- Aylık dağılım
- Toplam kazanç
- Vergi özeti
- Hedef başarı

Rapor İndirme:
1. Raporlar sayfasına gidin
2. Tarih aralığı seçin
3. Rapor türünü seçin
4. Excel/PDF indir

Sorun Giderme:

Ödeme Alınamadı:
- Ödeme yöntemini kontrol edin
- IBAN doğru mu?
- Hesap aktif mi?
- Destek ekibi ile görüşün

Eksik Ödeme:
- Ödeme detaylarını kontrol edin
- Kesintileri inceleyin
- Faturayı kontrol edin
- İtiraz edin

Geç Ödeme:
- Ödeme günü Pazartesi
- Banka tatilleri etkiler
- 2 iş günü gecikme normal
- Sonra destek ekibi

İpuçları:
- Düzenli teslimat yapın
- Puanınızı yüksek tutun
- Hızlı teklif verin
- Geniş mesafe filtresi
- Yoğun saatlerde aktif olun
- Kazancınızı takip edin`,
    relatedArticles: ['c001', 'c002', 'c006', 'c007']
  },
  {
    id: 'c006',
    title: 'Puan Sistemi ve Değerlendirmeler',
    category: 'Güvenlik',
    categoryId: 'safety',
    role: 'courier',
    tags: ['puan', 'değerlendirme', 'yorum'],
    content: `Puan ve Değerlendirme Sistemi

Puan Sistemi:

Nasıl Çalışır:
- Her teslimat sonrası değerlendirilirsiniz
- Çiçekçi ve müşteri puan verir
- 5 üzerinden puanlama
- Ortalama puanınız hesaplanır

Değerlendirme Kriterleri:
- Zamanında teslimat (5 puan)
- Ürün güvenliği (5 puan)
- İletişim kalitesi (5 puan)
- Profesyonellik (5 puan)
- Genel memnuniyet (5 puan)

Puan Hesaplama:
- Tüm değerlendirmelerin ortalaması
- Son 100 teslimat ağırlıklı
- Otomatik güncelleme
- Profilde görünür

Puan Etkileri:

Yüksek Puan (4.5+):
- Öne çıkarsınız
- Çiçekçiler sizi tercih eder
- Daha çok teklif alırsınız
- Daha iyi kazanç

Orta Puan (4.0-4.5):
- Normal görünürsünüz
- Rekabetçi teklifler
- Standart kazanç
- İyileştirme gerekli

Düşük Puan (3.5-4.0):
- Uyarı alırsınız
- Az teklif alırsınız
- Düşük kazanç
- Acil iyileştirme

Çok Düşük Puan (3.5 altı):
- Hesap incelemesi
- Çok az sipariş
- Eğitim gerekli
- Hesap askıya alınabilir

Değerlendirme Görüntüleme:

Değerlendirmelerim:
1. Profil → Değerlendirmeler
2. Tüm yorumlar
3. Puan detayları
4. Filtreleme seçenekleri

Yorum Detayları:
- Değerlendiren kişi
- Tarih
- Puan
- Yorum metni
- Sipariş bilgisi

Filtreleme:
- Tarihe göre
- Puana göre
- Çiçekçiye göre
- Yorum var/yok

Yorum Yanıtlama:

Yanıt Verme:
1. Yorum seçin
2. "Yanıtla" butonuna tıklayın
3. Yanıtınızı yazın
4. Gönder

Yanıt İpuçları:
- Teşekkür edin
- Profesyonel olun
- Kısa ve öz
- Olumlu dil kullanın

Olumsuz Yorumlara:
- Sakin kalın
- Özür dileyin
- Açıklama yapın
- Çözüm önerin
- Öğrenin ve gelişin

Puan Artırma:

Zamanında Teslimat:
- Verdiğiniz süreye uyun
- Erken teslimat bonus
- Gecikmede bilgilendirin
- Güvenilir olun

Ürün Güvenliği:
- Özenle taşıyın
- Hasar vermeyin
- Sağlam paketleme
- Dikkatli sürüş

İletişim:
- Müşteri ile iletişimde kalın
- Çiçekçiyi bilgilendirin
- Hızlı yanıt verin
- Profesyonel olun

Profesyonellik:
- Temiz ve düzenli
- Güler yüzlü
- Saygılı
- Yardımsever

Şikayet Yönetimi:

Şikayet Türleri:
- Geç teslimat
- Ürün hasarı
- Kötü iletişim
- Profesyonellik eksikliği
- Yanlış adres

Şikayet Çözümü:
1. Şikayeti dinleyin
2. Özür dileyin
3. Sorunu anlayın
4. Çözüm sunun
5. Takip edin

Destek Ekibi:
- Şikayetler incelenir
- Taraflar dinlenir
- Adil karar verilir
- Gerekirse eğitim

İtiraz Süreci:

Haksız Değerlendirme:
- İtiraz edebilirsiniz
- Destek ekibi inceler
- Kanıt sunun
- 7 gün içinde sonuç

İtiraz Nedenleri:
- Yanlış bilgi
- Hakaret
- Çiçekçi/müşteri kusuru
- Sistem hatası
- Gerçek dışı iddia

İtiraz Süreci:
1. Değerlendirme seçin
2. "İtiraz Et" butonuna tıklayın
3. Neden seçin
4. Açıklama yazın
5. Kanıt ekleyin
6. Gönder

Değerlendirme Raporları:

Aylık Rapor:
- Toplam değerlendirme
- Ortalama puan
- Yorum sayısı
- Trend analizi

Kategori Bazlı:
- Zamanında teslimat puanı
- Ürün güvenliği puanı
- İletişim puanı
- Profesyonellik puanı

Karşılaştırma:
- Önceki ay ile
- Diğer kuryelerle
- Hedef ile
- Gelişim

İpuçları:
- Her teslimatı önemseyin
- Müşteri memnuniyeti öncelik
- Profesyonel davranın
- Sorunları hemen çözün
- Geri bildirimleri dikkate alın
- Sürekli gelişin`,
    relatedArticles: ['c002', 'c005', 'c007', 'c008']
  }
];

// ==================== HELPER FUNCTIONS ====================

export const getAllArticles = (role: 'flowerist' | 'courier' | 'both'): HelpArticle[] => {
  if (role === 'both') {
    return [...floweristArticles, ...courierArticles];
  }
  return role === 'flowerist' ? floweristArticles : courierArticles;
};

export const getArticleById = (id: string, role: 'flowerist' | 'courier' | 'admin'): HelpArticle | undefined => {
  const articles = role === 'admin' ? floweristArticles : (role === 'flowerist' ? floweristArticles : courierArticles);
  return articles.find(a => a.id === id);
};

export const getArticlesByCategory = (categoryId: string, role: 'flowerist' | 'courier' | 'admin'): HelpArticle[] => {
  const articles = role === 'admin' ? floweristArticles : (role === 'flowerist' ? floweristArticles : courierArticles);
  return articles.filter(a => a.categoryId === categoryId);
};

export const searchArticles = (query: string, role: 'flowerist' | 'courier'): HelpArticle[] => {
  const articles = role === 'flowerist' ? floweristArticles : courierArticles;
  const lowerQuery = query.toLowerCase();
  
  return articles.filter(article => 
    article.title.toLowerCase().includes(lowerQuery) ||
    article.content.toLowerCase().includes(lowerQuery) ||
    article.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
};

export const getRelatedArticles = (articleId: string, role: 'flowerist' | 'courier'): HelpArticle[] => {
  const article = getArticleById(articleId, role);
  if (!article) return [];
  
  const articles = role === 'flowerist' ? floweristArticles : courierArticles;
  return article.relatedArticles
    .map(id => articles.find(a => a.id === id))
    .filter((a): a is HelpArticle => a !== undefined);
};
