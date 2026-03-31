import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface Props {
  userRole: string | null;
}

export function FAQSection({ userRole }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const courierFAQs: FAQ[] = [
    {
      id: 'c1',
      question: 'Teklif verdikten sonra iptal edebilir miyim?',
      answer: 'Hayır, teklif verdikten sonra iptal edemezsiniz. Ancak çiçekçi teklifinizi kabul etmezse otomatik olarak iptal olur. Kabul edildikten sonra ilk 5 dakika içinde ücretsiz iptal hakkınız vardır.',
      category: 'Teklif ve Sipariş'
    },
    {
      id: 'c2',
      question: 'Ödememi ne zaman alırım?',
      answer: 'Teslimat tamamlandıktan sonra ödemeniz onaylanır ve her Pazartesi hesabınıza yatırılır. Minimum ödeme tutarı 100 TL\'dir. Bekleyen ödemelerinizi Kazançlarım sayfasından takip edebilirsiniz.',
      category: 'Ödeme'
    },
    {
      id: 'c3',
      question: 'Kaza yaptım, ne yapmalıyım?',
      answer: 'Önce güvenliğinizi sağlayın, gerekirse 112\'yi arayın. Sonra uygulamada Profil → Acil Durum → Kaza Bildirimi yapın. Fotoğraf ekleyin ve destek ekibimiz 15 dakika içinde sizi arayacak. Tüm kuryelerimiz otomatik sigortalıdır.',
      category: 'Acil Durum'
    },
    {
      id: 'c4',
      question: 'Müşteri evde yoksa ne yapmalıyım?',
      answer: 'Önce müşteriyi arayın (2-3 kez), 10 dakika bekleyin. Komşu veya kapıcıya bırakma için müşteri onayı alın. Teslim edilemezse "Müşteri Bulunamadı" seçeneğini işaretleyin ve ürünü dükkan sahibine geri götürün. Teslimat ücretiniz tam ödenir, ceza yoktur.',
      category: 'Teslimat'
    },
    {
      id: 'c5',
      question: 'Aynı anda kaç siparişe teklif verebilirim?',
      answer: 'Sınırsız sayıda siparişe teklif verebilirsiniz. Ancak aynı anda en fazla 3 aktif teslimatınız olabilir. Deneyim puanınız arttıkça bu limit 5\'e çıkar.',
      category: 'Teklif ve Sipariş'
    },
    {
      id: 'c6',
      question: 'Vergi kesintisi var mı?',
      answer: 'Evet, %15 stopaj otomatik kesilir. Yıllık kazancınız 100.000 TL\'yi aşarsa vergi beyannamesi vermeniz gerekir. Detaylı bilgi için muhasebeci ile görüşmenizi öneririz.',
      category: 'Ödeme'
    },
    {
      id: 'c7',
      question: 'Ürün zarar gördü, sorumlu muyum?',
      answer: 'Paketleme sırasında hasar varsa çiçekçi sorumludur. Teslimat sırasında hasar olursa kurye sorumludur. Hemen fotoğraf çekin ve hasar bildirimi yapın. Sigorta 5.000 TL\'ye kadar kapsar.',
      category: 'Sorumluluk'
    },
    {
      id: 'c8',
      question: 'Puanım nasıl yükselir?',
      answer: 'Zamanında teslimat, müşteri memnuniyeti, düşük iptal oranı ve çiçekçi değerlendirmeleri puanınızı yükseltir. 4.5+ puan için en az 50 teslimat yapmalısınız.',
      category: 'Puan Sistemi'
    },
    {
      id: 'c9',
      question: 'Hangi araçlarla çalışabilirim?',
      answer: 'Motosiklet, bisiklet, scooter veya araba ile çalışabilirsiniz. Araç ruhsatı ve sürücü belgesi gereklidir. Trafik sigortası zorunludur, kasko önerilir.',
      category: 'Araç ve Belgeler'
    },
    {
      id: 'c10',
      question: 'Çalışma saatlerim esnek mi?',
      answer: 'Evet, tamamen esnek çalışırsınız. İstediğiniz zaman online olup sipariş alabilirsiniz. Minimum çalışma saati yoktur.',
      category: 'Çalışma Koşulları'
    }
  ];

  const floweristFAQs: FAQ[] = [
    {
      id: 'f1',
      question: 'Sipariş oluştururken konum neden önemli?',
      answer: 'Dükkan konumunuz kuryeler için mesafe hesaplaması yapar. Doğru konum olmadan sipariş oluşturamazsınız. Ayarlar → Konum bölümünden GPS ile otomatik alabilir veya manuel girebilirsiniz.',
      category: 'Sipariş Oluşturma'
    },
    {
      id: 'f2',
      question: 'Maksimum kurye ücretini nasıl belirlemeliyim?',
      answer: '0-5 km: 30-40 TL, 5-10 km: 40-60 TL, 10-15 km: 60-80 TL, 15+ km: 80-100 TL önerilir. Daha yüksek ücret daha çok teklif getirir. Kuryeler daha düşük teklif verebilir.',
      category: 'Ücretlendirme'
    },
    {
      id: 'f3',
      question: 'Kurye gelmedi, ne yapmalıyım?',
      answer: 'İlk 15 dakika kurye ile iletişime geçin. 15-30 dakika arası "Kurye Gecikmesi" bildirimi yapın. 30+ dakika sonra "Kurye Gelmedi" seçeneğini işaretleyin. Otomatik yeni kurye atanır ve ücret iade edilir.',
      category: 'Kurye Sorunları'
    },
    {
      id: 'f4',
      question: 'Hangi teklifi seçmeliyim?',
      answer: 'Fiyat, kurye puanı (4.5+ önerilir), teslimat sayısı (100+ deneyimli) ve tahmini süreyi değerlendirin. En düşük teklif yeşil gösterilir ve tasarruf miktarı hesaplanır.',
      category: 'Teklif Değerlendirme'
    },
    {
      id: 'f5',
      question: 'Siparişi iptal edebilir miyim?',
      answer: 'Teklif bekleniyor: Ücretsiz. Kurye atandı (ürün alınmadı): 20 TL ceza. Kurye ürünü aldı: 50 TL ceza + kurye ücreti. Teslimat yolda: İptal edilemez.',
      category: 'İptal İşlemleri'
    },
    {
      id: 'f6',
      question: 'Komisyon oranı nedir?',
      answer: 'Platform komisyonu teslimat ücretinin %10\'udur. Örnek: 50 TL teslimat için 5 TL komisyon kesilir. İlk 10 teslimat komisyonsuz.',
      category: 'Ücretlendirme'
    },
    {
      id: 'f7',
      question: 'Ürün hasarlı ulaştı, ne yapmalıyım?',
      answer: 'Hemen fotoğraf çekin, Siparişlerim → Hasar Bildir yapın. En az 3 fotoğraf yükleyin. Kurye kusurlu ise tam tazminat 3-5 iş günü içinde ödenir. Sigorta 5.000 TL\'ye kadar kapsar.',
      category: 'Hasar ve Tazminat'
    },
    {
      id: 'f8',
      question: 'Teklif gelmezse ne yapmalıyım?',
      answer: 'Maksimum ücreti artırın, teslimat saatini esnekleştirin veya destek ekibi ile görüşün. Ortalama 3-5 teklif gelir, ilk 5 dakikada gelen teklifler genelde iyidir.',
      category: 'Teklif Değerlendirme'
    },
    {
      id: 'f9',
      question: 'Fatura nasıl alırım?',
      answer: 'Siparişlerim → Tamamlanan Siparişler → Fatura İndir. E-fatura otomatik oluşturulur. Aylık toplu fatura için Ayarlar → Faturalama bölümünden talep edebilirsiniz.',
      category: 'Fatura ve Ödeme'
    },
    {
      id: 'f10',
      question: 'Çalışma saatlerimi nasıl belirlerim?',
      answer: 'Ayarlar → Dükkan Bilgileri → Çalışma Saatleri bölümünden her gün için ayrı saat belirleyebilirsiniz. Kapalı olduğunuzda sipariş alamazsınız.',
      category: 'Dükkan Ayarları'
    },
    {
      id: 'f11',
      question: 'Müşteri ürünü kabul etmedi, ne olur?',
      answer: 'Kurye ürünü size geri getirir. Teslimat ücreti tam ödenir. Müşteriden tahsil etmek sizin sorumluluğunuzdadır. İptal cezası uygulanmaz.',
      category: 'İptal İşlemleri'
    },
    {
      id: 'f12',
      question: 'Envanter yönetimi var mı?',
      answer: 'Evet, Envanter sekmesinden ürünlerinizi ekleyebilir, stok takibi yapabilir ve fiyat belirleyebilirsiniz. Stokta olmayan ürünler otomatik gizlenir.',
      category: 'Dükkan Yönetimi'
    }
  ];

  const faqs = userRole === 'courier' ? courierFAQs : floweristFAQs;

  const filteredFAQs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(faqs.map(f => f.category)));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Sıkça Sorulan Sorular</h2>
        <p className="text-gray-500">En çok merak edilen konular ve cevapları</p>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Soru ara..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-12 h-12 rounded-xl"
        />
      </div>

      <div className="space-y-6">
        {categories.map((category) => {
          const categoryFAQs = filteredFAQs.filter(f => f.category === category);
          if (categoryFAQs.length === 0) return null;

          return (
            <div key={category} className="space-y-3">
              <h3 className="font-semibold text-lg text-gray-900">{category}</h3>
              <div className="space-y-2">
                {categoryFAQs.map((faq, index) => (
                  <motion.div
                    key={faq.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-xl border border-gray-100 overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-medium text-gray-900 pr-4">{faq.question}</span>
                      <ChevronDown
                        className={cn(
                          'w-5 h-5 text-gray-400 flex-shrink-0 transition-transform',
                          expandedId === faq.id && 'rotate-180'
                        )}
                      />
                    </button>
                    <AnimatePresence>
                      {expandedId === faq.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="px-4 pb-4 text-gray-600 border-t border-gray-100 pt-4">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {filteredFAQs.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">Aradığınız soruyu bulamadık.</p>
          <p className="text-sm text-gray-400 mt-2">Akıllı asistan ile görüşebilir veya destek ekibimize ulaşabilirsiniz.</p>
        </div>
      )}
    </div>
  );
}
