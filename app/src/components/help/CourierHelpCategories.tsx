import { motion } from 'framer-motion';
import { 
  Package, 
  MapPin, 
  AlertCircle, 
  XCircle, 
  CreditCard,
  Shield,
  Truck,
  Clock,
  Phone,
  FileText,
  ChevronRight
} from 'lucide-react';
import { AnimatedCard } from '@/components/common';

interface Props {
  onSelectCategory: (category: string) => void;
}

export function CourierHelpCategories({ onSelectCategory }: Props) {
  const categories = [
    {
      id: 'order-pickup',
      title: 'Sipariş Alma',
      description: 'Teklif verme, sipariş kabul etme',
      icon: Package,
      color: 'blue',
      articles: [
        'Nasıl teklif veririm?',
        'Teklif tutarını nasıl belirlerim?',
        'Sipariş kabul edilmezse ne olur?',
        'Aynı anda kaç teklif verebilirim?'
      ]
    },
    {
      id: 'delivery-process',
      title: 'Teslimat Süreci',
      description: 'Ürün alma, teslimat yapma',
      icon: Truck,
      color: 'emerald',
      articles: [
        'Dükkanı nasıl bulurum?',
        'Ürünü nasıl teslim alırım?',
        'Müşteri evde yoksa ne yapmalıyım?',
        'Teslimat süresini aşarsam ne olur?'
      ]
    },
    {
      id: 'accidents',
      title: 'Kaza ve Sorunlar',
      description: 'Kaza bildirimi, ürün hasarı',
      icon: AlertCircle,
      color: 'red',
      articles: [
        'Kaza yaptım, ne yapmalıyım?',
        'Ürün zarar gördü',
        'Aracım arızalandı',
        'Sigorta nasıl çalışır?'
      ]
    },
    {
      id: 'cancellation',
      title: 'İptal İşlemleri',
      description: 'Sipariş iptali, geri çekilme',
      icon: XCircle,
      color: 'amber',
      articles: [
        'Kabul ettiğim siparişi iptal edebilir miyim?',
        'İptal cezası var mı?',
        'Müşteri iptal ederse ne olur?',
        'Acil durum iptali'
      ]
    },
    {
      id: 'payments',
      title: 'Ödemeler',
      description: 'Kazanç, ödeme alma',
      icon: CreditCard,
      color: 'green',
      articles: [
        'Ödememi ne zaman alırım?',
        'Ödeme yöntemleri nelerdir?',
        'Kazancımı nasıl görürüm?',
        'Vergi kesintisi var mı?'
      ]
    },
    {
      id: 'safety',
      title: 'Güvenlik',
      description: 'Hesap güvenliği, doğrulama',
      icon: Shield,
      color: 'purple',
      articles: [
        'Hesabımı nasıl güvende tutarım?',
        'Kimlik doğrulama',
        'Şüpheli sipariş bildirimi',
        'Güvenlik ipuçları'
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
