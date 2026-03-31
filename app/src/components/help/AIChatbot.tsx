import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  options?: string[];
  relatedTopics?: string[];
}

interface Props {
  userRole: string | null;
  onClose: () => void;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  inputMessage: string;
  setInputMessage: (message: string) => void;
}

export function AIChatbot({ userRole, onClose, messages, setMessages, inputMessage, setInputMessage }: Props) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);

  // Body scroll lock
  useEffect(() => {
    const scrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      window.scrollTo(0, scrollY);
    };
  }, []);

  useEffect(() => {
    if (messages.length === 0) {
      // Welcome message
      const welcomeMessage: Message = {
        id: '1',
        type: 'bot',
        content: userRole === 'courier' 
          ? 'Merhaba! Ben ÇiçekKurye akıllı asistanıyım. Size nasıl yardımcı olabilirim?' 
          : 'Merhaba! Dükkanınız için size nasıl yardımcı olabilirim?',
        timestamp: new Date(),
        options: userRole === 'courier' ? [
          'Sipariş nasıl alırım?',
          'Kaza bildirimi',
          'Ödeme sorusu',
          'Sipariş iptali'
        ] : [
          'Sipariş oluşturma',
          'Kurye gelmedi',
          'Teklif değerlendirme',
          'İptal işlemi'
        ]
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getAIResponse = (userMessage: string): { content: string; relatedTopics: string[] } => {
    const msg = userMessage.toLowerCase();
    let content = '';
    let relatedTopics: string[] = [];

    // Anahtar kelime eşleştirme fonksiyonu
    const hasKeywords = (...keywords: string[]) => keywords.some(k => msg.includes(k));

    // KURYE CEVAPLARI
    if (userRole === 'courier') {
      // Sipariş alma
      if (hasKeywords('sipariş', 'al', 'kabul', 'teklif')) {
        content = `🚴 **Sipariş Alma**

**Hızlı Adımlar:**
1. Müsait Siparişler → Sipariş seç
2. "Kabul Et" (maks ücret) veya "Teklif Ver" (istediğin tutar)
3. Çiçekçi onayını bekle (teklif verdiysen)

**Teklif Stratejisi:**
• Düşük teklif = Öncelik
• Yakın mesafe = Karlı
• Hızlı teslimat = Bonus puan

**Önemli:** Gerçekçi süre ver, aracını kontrol et!`;
        relatedTopics = ['Teslimat süreci', 'Ödeme sistemi', 'İptal kuralları', 'Puan sistemi'];
      }
      
      // Teslimat
      else if (hasKeywords('teslimat', 'teslim', 'ürün', 'müşteri')) {
        content = `📦 **Teslimat Süreci**

**1. Ürünü Al:**
• Dükkan adresine git
• Sipariş no söyle
• Ürünü kontrol et
• "Ürünü Aldım" (2 sn bas)

**2. Yolda:**
• GPS otomatik başlar
• Müşteri takip edebilir

**3. Teslim Et:**
• Müşteriye ulaş
• Ürünü teslim et
• "Teslim Edildi" (2 sn bas)

**Sorun:** Müşteri yok → 3 kez ara, 10 dk bekle, çiçekçiyi ara`;
        relatedTopics = ['Müşteri iletişimi', 'GPS takibi', 'Sorun çözme', 'Güvenlik'];
      }
      
      // Ödeme
      else if (hasKeywords('ödeme', 'para', 'kazanç', 'ücret', 'maaş')) {
        content = `💰 **Ödeme Sistemi**

**Kazanç:**
• Teslimat ücreti - %15 stopaj = Net kazanç
• Örnek: 100 TL → 85 TL net

**Ödeme Zamanı:**
• Her Pazartesi toplu ödeme
• Minimum 100 TL
• Banka/Papara/İninal

**Kazanç Artırma:**
• Online kal (8+ saat/gün)
• Yüksek puan = Daha çok sipariş
• Yoğun saatler: 10-12, 14-16, 17-19`;
        relatedTopics = ['Vergi beyanı', 'Kazanç optimizasyonu', 'Ödeme sorunları', 'Fatura'];
      }
      
      // İptal
      else if (hasKeywords('iptal', 'vazgeç', 'cancel')) {
        content = `❌ **İptal Kuralları**

**Cezalar:**
• 0-5 dk: Ücretsiz
• 5-30 dk: 10 TL ceza
• Ürün aldıktan sonra: 50 TL ceza
• Yolda: İptal edilemez

**Cezasız İptal:**
✓ Kaza (belge ile)
✓ Hastalık (rapor ile)
✓ Araç arızası (fotoğraf)

**Etki:** 3 iptal/ay → Uyarı, 10+ → Hesap askıya alınabilir`;
        relatedTopics = ['Acil durum', 'Ceza itiraz', 'Hesap durumu', 'Puan sistemi'];
      }
      
      // Kaza/Acil
      else if (hasKeywords('kaza', 'acil', 'accident', 'emergency')) {
        content = `🚨 **Acil Durum**

**İlk Adımlar:**
1. Güvenlik öncelikli → 112 ara
2. Uygulama: Profil → Acil Durum → Kaza Bildirimi
3. Müşteriyi ara, durumu açıkla

**Destek:** 5 dk içinde sizi arar, yönlendirir

**Sigorta:** Tüm teslimat süreci, maks 50.000 TL

**Sipariş:** Cezasız iptal, ücret tam ödenir

📞 Acil: 0850 XXX XX XX (7/24)`;
        relatedTopics = ['Sigorta detayları', 'İptal kuralları', 'Destek hattı', 'Yasal haklar'];
      }
      
      // Puan sistemi
      else if (hasKeywords('puan', 'rating', 'değerlendirme', 'yıldız')) {
        content = `⭐ **Puan Sistemi**

**Puan Kazanma:**
• Zamanında teslimat
• İyi iletişim
• Temiz görünüm
• Müşteri memnuniyeti

**Yüksek Puan Avantajları:**
• Daha çok sipariş teklifi
• Öncelikli gösterim
• Bonus ödemeler

**Puan Kaybetme:**
• Geç teslimat
• İptal
• Kötü iletişim
• Şikayet`;
        relatedTopics = ['Sipariş alma', 'Teslimat', 'İptal kuralları', 'Kazanç artırma'];
      }
      
      // Default kurye
      else {
        content = `👋 **Kurye Asistanı**

Size yardımcı olabileceğim konular:

📦 **Sipariş:** Alma, teklif verme, kabul etme
🚴 **Teslimat:** Ürün alma, teslim etme, GPS
💰 **Ödeme:** Kazanç, ödeme zamanı, vergi
❌ **İptal:** Kurallar, cezalar, cezasız iptal
🚨 **Acil:** Kaza, sigorta, destek
⭐ **Puan:** Kazanma, kaybetme, avantajlar

Hangi konuda yardım istersiniz?`;
        relatedTopics = ['Sipariş alma', 'Teslimat', 'Ödeme', 'İptal', 'Acil durum', 'Puan'];
      }
    }
    
    // ÇİÇEKÇİ CEVAPLARI
    else {
      // Sipariş oluşturma
      if (hasKeywords('sipariş', 'oluştur', 'yeni', 'ekle', 'create')) {
        content = `🌸 **Sipariş Oluşturma**

**Hızlı Adımlar:**
1. "Yeni Sipariş" butonu
2. Ürün bilgileri (fotoğraf önemli!)
3. Müşteri bilgileri (ad, tel, adres)
4. Teslimat detayları (tarih, saat)
5. Kurye ücreti belirle
6. Oluştur!

**Kurye Ücreti:**
• 0-5 km: 30-50 TL
• 5-10 km: 50-80 TL
• 10-20 km: 80-150 TL

**İpuçları:**
✓ Net fotoğraflar
✓ Detaylı adres
✓ Gerçekçi ücret
✗ Eksik bilgi`;
        relatedTopics = ['Kurye seçimi', 'Teklif değerlendirme', 'Envanter', 'Fiyatlandırma'];
      }
      
      // Kurye sorunları
      else if (hasKeywords('kurye', 'gelme', 'geç', 'late')) {
        content = `🚫 **Kurye Gelmedi**

**İlk 15 dk:** Kuryeyi ara, konum sor

**15-30 dk:** Tekrar ara, "Kurye Gecikmesi" butonu

**30+ dk:** "Kurye Gelmedi" → Otomatik yeni kurye

**Müşteri:** Hemen ara, durumu açıkla, özür dile

**Ücret:** Kurye gelmezse tam iade (3-5 iş günü)

**Önleme:** Yüksek puanlı kurye seç, doğru adres ver

📞 Acil: 0850 XXX XX XX`;
        relatedTopics = ['Kurye değerlendirme', 'İptal', 'Ücret iadesi', 'Acil teslimat'];
      }
      
      // Teklif değerlendirme
      else if (hasKeywords('teklif', 'değerlendir', 'seç', 'kurye seç')) {
        content = `⭐ **Teklif Değerlendirme**

**Kriterler:**
• Fiyat (%40): En düşük = En karlı
• Puan (%30): 4.5+ = Güvenilir
• Deneyim (%20): 100+ teslimat = İyi
• Süre (%10): Hızlı = Bonus

**Teklif Kabul:**
1. En uygun teklifi seç
2. "Teklifi Kabul Et"
3. Kurye otomatik atanır

**Teklif Gelmedi:**
• 30 dk bekle
• Ücreti artır
• Destek ara

**İpucu:** Hızlı karar ver, deneyimli kurye seç!`;
        relatedTopics = ['Kurye seçimi', 'Fiyatlandırma', 'Puan sistemi', 'İptal'];
      }
      
      // İptal/İade
      else if (hasKeywords('iptal', 'iade', 'cancel', 'refund')) {
        content = `❌ **İptal ve İade**

**İptal Kuralları:**
• Kurye atanmadan: Ücretsiz
• Kurye yolda: İptal edilemez
• Kurye gelmedi: Tam iade

**Ücret İadesi:**
• Kurye gelmezse: Tam iade
• 30+ dk gecikme: Tam iade
• 3-5 iş günü içinde

**İptal Süreci:**
1. Siparişlerim → Sipariş seç
2. "İptal Et" butonu
3. Neden seç
4. Onayla

**Müşteri:** Hemen bilgilendir, alternatif sun`;
        relatedTopics = ['Kurye sorunları', 'Ücret iadesi', 'Müşteri iletişimi', 'Destek'];
      }
      
      // Ödeme/Ücret
      else if (hasKeywords('ödeme', 'ücret', 'fiyat', 'para', 'payment')) {
        content = `💰 **Ödeme ve Ücretler**

**Kurye Ücreti:**
• Mesafeye göre belirle
• Sistem otomatik önerir
• Yüksek ücret = Daha çok teklif

**Ödeme:**
• Kurye teslim edince otomatik
• Haftalık toplu ödeme
• Fatura/vergi otomatik

**Tasarruf:**
• Düşük teklifleri kabul et
• Deneyimli kurye seç
• Toplu sipariş ver

**Sorun:** destek@cicekkurye.com`;
        relatedTopics = ['Teklif değerlendirme', 'Fatura', 'Vergi', 'Ücret iadesi'];
      }
      
      // Default çiçekçi
      else {
        content = `🌸 **Çiçekçi Asistanı**

Size yardımcı olabileceğim konular:

📦 **Sipariş:** Oluşturma, envanter, yayınlama
🚴 **Kurye:** Seçimi, sorunlar, gelmedi
⭐ **Teklif:** Değerlendirme, kabul etme
❌ **İptal:** Kurallar, iade, çözüm
💰 **Ödeme:** Ücret, fatura, vergi
⚙️ **Ayarlar:** Profil, konum, bildirim

Hangi konuda yardım istersiniz?`;
        relatedTopics = ['Sipariş oluşturma', 'Kurye seçimi', 'Teklif', 'İptal', 'Ödeme', 'Ayarlar'];
      }
    }

    return { content, relatedTopics };
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages([...messages, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI thinking
    setTimeout(() => {
      const { content, relatedTopics } = getAIResponse(inputMessage);
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content,
        timestamp: new Date(),
        relatedTopics
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleOptionClick = (option: string) => {
    setInputMessage(option);
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleRelatedTopicClick = (topic: string) => {
    setInputMessage(topic);
    setTimeout(() => handleSendMessage(), 100);
  };

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm"
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        margin: 0
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl flex flex-col shadow-2xl"
        style={{
          maxWidth: '700px',
          width: '100%',
          height: '85vh',
          maxHeight: '600px',
          position: 'relative',
          margin: 0
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-[#2d5a27] to-emerald-600">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Akıllı Asistan</h3>
              <p className="text-xs text-white/80 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                7/24 Aktif
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                'flex gap-3',
                message.type === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.type === 'bot' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2d5a27] to-emerald-600 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}
              
              <div className={cn(
                'max-w-[80%] rounded-2xl px-4 py-3',
                message.type === 'user'
                  ? 'bg-[#2d5a27] text-white'
                  : 'bg-gray-100 text-gray-900'
              )}>
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                
                {message.options && (
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    {message.options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleOptionClick(option)}
                        className="px-3 py-2 bg-white text-gray-700 rounded-xl text-xs font-medium hover:bg-gray-50 transition-colors"
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}

                {message.relatedTopics && message.relatedTopics.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-gray-200">
                    <p className="text-xs font-medium text-gray-600 mb-2">İlgili Konular:</p>
                    <div className="flex flex-wrap gap-2">
                      {message.relatedTopics.map((topic, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleRelatedTopicClick(topic)}
                          className="px-3 py-1.5 bg-white text-gray-700 rounded-lg text-xs font-medium hover:bg-[#2d5a27] hover:text-white transition-colors border border-gray-200"
                        >
                          {topic}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {message.type === 'user' && (
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
              )}
            </motion.div>
          ))}

          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2d5a27] to-emerald-600 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex gap-2">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Mesajınızı yazın..."
              className="flex-1 rounded-xl"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isTyping}
              className="bg-[#2d5a27] hover:bg-[#234a1f] rounded-xl px-6"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}