import { motion } from 'framer-motion';
import { ArrowLeft, ThumbsUp, ThumbsDown, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { showToast } from '@/components/common/ToastProvider';

interface Props {
  article: {
    title: string;
    content: string;
    category: string;
  };
  onBack: () => void;
}

export function HelpArticle({ article, onBack }: Props) {
  const handleHelpful = (helpful: boolean) => {
    showToast.success(helpful ? 'Tesekkurler!' : 'Geri bildiriminiz alindi');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.content.substring(0, 100) + '...',
      });
    } else {
      showToast.success('Link kopyalandi');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={onBack}
        className="rounded-xl"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Geri
      </Button>

      {/* Article */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="mb-4">
          <span className="text-xs font-medium text-[#2d5a27] bg-[#2d5a27]/10 px-3 py-1 rounded-full">
            {article.category}
          </span>
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{article.title}</h1>
        
        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
            {article.content}
          </div>
        </div>

        {/* Feedback */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-sm font-medium text-gray-900 mb-3">Bu makale yardımcı oldu mu?</p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleHelpful(true)}
              className="rounded-xl"
            >
              <ThumbsUp className="w-4 h-4 mr-2" />
              Evet
            </Button>
            <Button
              variant="outline"
              onClick={() => handleHelpful(false)}
              className="rounded-xl"
            >
              <ThumbsDown className="w-4 h-4 mr-2" />
              Hayir
            </Button>
            <Button
              variant="outline"
              onClick={handleShare}
              className="rounded-xl ml-auto"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Paylas
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
