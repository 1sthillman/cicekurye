import { motion } from 'framer-motion';
import { 
  Store, 
  Package, 
  Truck, 
  XCircle, 
  CreditCard,
  TrendingUp,
  AlertCircle,
  Settings,
  ChevronRight
} from 'lucide-react';
import { AnimatedCard } from '@/components/common';

interface Props {
  onSelectCategory: (category: string) => void;
}

export function FloweristHelpCategories({ onSelectCategory }: Props) {
  const categories = [
    {
      id: 'order-management',
      title: 'Sipariş Yönetimi',
      description: 'Sipariş oluşturma, düzenleme',
      icon: Package,
      color: 'blue',
      articles: [
        'Nasıl sipariş oluştururum?',
        'Sipariş detaylarını nasıl düzenlerim?',
        'Maksimum kurye ücretini nasıl belirlerim?',
        'Sipariş durumunu nasıl takip ederim?'
      ]
    },
    {
      id: 'courier-issues',
      title: 'Kurye Sorunları',
      description: 'Kurye gelmedi, geç kaldı',
      icon: Truck,
      color: 'red',
      articles: [
        'Kurye gelmedi, ne yapmalıyım?',
        'Kurye geç kaldı',
        'Kurye ile iletişim kuramıyorum',
        'Kurye yanlış adrese gitti'
      ]
    },
    {
      id: 'bids',
      title: 'Teklif Sistemi',
      description: 'Teklif alma, değerlendirme',
      icon: TrendingUp,
      color: 'emerald',
      articles: [
        'Teklifler nasıl çalışır?',
        'Hangi teklifi seçmeliyim?',
        'Teklif gelmezse ne olur?',
        'Teklifi reddetme'
      ]
    },
    {
      id: 'cancellation-refund',
      title: 'İptal ve İade',
      description: 'Sipariş iptali, para iadesi',
      icon: XCircle,
      color: 'amber',
      articles: [
        'Siparişi nasıl iptal ederim?',
        'İptal ücreti var mı?',
        'Para iadesi ne zaman yapılır?',
        'Müşteri ürünü kabul etmedi'
      ]
    },
    {
      id: 'payments-fees',
      title: 'Ödemeler ve Ücretler',
      description: 'Ödeme, komisyon, fatura',
      icon: CreditCard,
      color: 'green',
      articles: [
        'Ödeme nasıl yapılır?',
        'Komisyon oranları nedir?',
        'Fatura nasıl alırım?',
        'Ödeme yöntemleri'
      ]
    },
    {
      id: 'product-damage',
      title: 'Ürün Hasarı',
      description: 'Hasar bildirimi, tazminat',
      icon: AlertCircle,
      color: 'red',
      articles: [
        'Ürün hasarlı ulaştı',
        'Hasar tazminatı nasıl alırım?',
        'Sigorta kapsamı nedir?',
        'Hasar fotoğrafı nasıl yüklenir?'
      ]
    },
    {
      id: 'shop-settings',
      title: 'Dükkan Ayarları',
      description: 'Profil, konum, çalışma saatleri',
      icon: Settings,
      color: 'purple',
      articles: [
        'Dükkan konumunu nasıl ayarlarım?',
        'Çalışma saatlerimi nasıl belirlerim?',
        'Profil bilgilerimi güncelleme',
        'Bildirim ayarları'
      ]
    },
    {
      id: 'store-management',
      title: 'Dükkan Yönetimi',
      description: 'Envanter, raporlar, analiz',
      icon: Store,
      color: 'blue',
      articles: [
        'Envanter nasıl yönetilir?',
        'Satış raporlarını görme',
        'Performans analizi',
        'Müşteri yorumları'
      ]
    }
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; text: string; icon: string }> = {
      blue: { bg: 'bg-blue-50', text: 'text-blue-900', icon: 'text-blue-600' },
      emerald: { bg: 'bg-emerald-50', text: 'text-emerald-900', icon: 'text-emerald-600' },
      red: { bg: 'bg-red-50', text: 'text-red-900', icon: 'text-red-600' },
      amber: { bg: 'bg-amber-50', text: 'text-amber-900', icon: 'text-amber-600' },
      green: { bg: 'bg-green-50', text: 'text-green-900', icon: 'text-green-600' },
      purple: { bg: 'bg-purple-50', text: 'text-purple-900', icon: 'text-purple-600' }
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Yardım Kategorileri</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((category, index) => {
          const Icon = category.icon;
          const colors = getColorClasses(category.color);
          
          return (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <AnimatedCard delay={0}>
                <div className="p-5">
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-6 h-6 ${colors.icon}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{category.title}</h3>
                      <p className="text-sm text-gray-500">{category.description}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {category.articles.map((article, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSelectCategory(category.id)}
                        className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors text-left"
                      >
                        <span className="text-sm text-gray-700">{article}</span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </button>
                    ))}
                  </div>
                </div>
              </AnimatedCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
