import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  MessageCircle, 
  ChevronRight,
  X,
  Send,
  Bot,
  User,
  Sparkles,
  HelpCircle,
  Package,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  FileText,
  TrendingUp,
  Shield,
  CreditCard,
  Settings,
  Truck,
  Store,
  XCircle,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/store';
import { showToast } from '@/components/common/ToastProvider';
import { AnimatedCard } from '@/components/common';
import { CourierHelpCategories } from './CourierHelpCategories';
import { FloweristHelpCategories } from './FloweristHelpCategories';
import { AIChatbot } from './AIChatbot';
import { HelpArticle } from './HelpArticle';
import { getArticleById, getArticlesByCategory } from './helpArticles';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  options?: string[];
}

export function HelpCenter() {
  const { userRole } = useAuth();
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);

  const handleSelectArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
  };

  const handleBackFromArticle = () => {
    setSelectedArticleId(null);
  };

  const handleBackFromCategory = () => {
    setSelectedCategory(null);
  };

  // Get selected article
  const selectedArticle = selectedArticleId 
    ? getArticleById(selectedArticleId, userRole || 'flowerist')
    : null;

  // Get articles for selected category
  const categoryArticles = selectedCategory
    ? getArticlesByCategory(selectedCategory, userRole || 'flowerist')
    : [];

  // Show article view
  if (selectedArticle) {
    return (
      <HelpArticle
        article={selectedArticle}
        onBack={handleBackFromArticle}
      />
    );
  }

  // Show category articles view
  if (selectedCategory) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={handleBackFromCategory}
          className="rounded-xl"
        >
          <X className="w-4 h-4 mr-2" />
          Geri
        </Button>

        <h2 className="text-2xl font-bold text-gray-900">Makaleler</h2>

        <div className="grid gap-4">
          {categoryArticles.map((article, index) => (
            <motion.button
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => handleSelectArticle(article.id)}
              className="bg-white rounded-xl border border-gray-100 p-4 text-left hover:border-[#2d5a27] hover:shadow-md transition-all"
            >
              <h3 className="font-semibold text-gray-900 mb-2">{article.title}</h3>
              <p className="text-sm text-gray-500 line-clamp-2">
                {article.content.substring(0, 150)}...
              </p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-[#2d5a27] font-medium">{article.category}</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900">Yardım Merkezi</h1>
        <p className="text-gray-500 mt-1">
          {userRole === 'flowerist' 
            ? 'Dükkan yönetimi için kapsamlı destek' 
            : 'Teslimat süreciniz için her türlü yardım'}
        </p>
      </motion.div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Sorunuzu arayın..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-12 h-14 text-lg rounded-2xl"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Button
          onClick={() => setShowChat(true)}
          className="h-24 flex-col gap-2 bg-gradient-to-br from-[#2d5a27] to-emerald-600 hover:from-[#234a1f] hover:to-emerald-700 rounded-2xl"
        >
          <Bot className="w-6 h-6" />
          <span className="text-sm">Akıllı Asistan</span>
        </Button>
        <Button
          variant="outline"
          className="h-24 flex-col gap-2 rounded-2xl"
        >
          <FileText className="w-6 h-6" />
          <span className="text-sm">SSS</span>
        </Button>
        <Button
          variant="outline"
          className="h-24 flex-col gap-2 rounded-2xl"
        >
          <Phone className="w-6 h-6" />
          <span className="text-sm">İletişim</span>
        </Button>
        <Button
          variant="outline"
          className="h-24 flex-col gap-2 rounded-2xl"
        >
          <HelpCircle className="w-6 h-6" />
          <span className="text-sm">Rehberler</span>
        </Button>
      </div>

      {/* Categories - Role Based */}
      {userRole === 'courier' ? (
        <CourierHelpCategories onSelectCategory={setSelectedCategory} />
      ) : (
        <FloweristHelpCategories onSelectCategory={setSelectedCategory} />
      )}

      {/* AI Chatbot */}
      <AnimatePresence>
        {showChat && (
          <AIChatbot
            userRole={userRole}
            onClose={() => setShowChat(false)}
            messages={messages}
            setMessages={setMessages}
            inputMessage={inputMessage}
            setInputMessage={setInputMessage}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
