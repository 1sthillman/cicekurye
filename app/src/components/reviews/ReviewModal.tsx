import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, MessageSquare, Zap, Award, Users } from 'lucide-react';
import { RatingStars } from './RatingStars';
import { reviewService } from '@/services/reviewService';
import { showToast } from '@/components/common/ToastProvider';
import type { Order } from '@/types';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  reviewerId: string;
  reviewerName: string;
  reviewerRole: 'flowerist' | 'courier';
}

export function ReviewModal({
  isOpen,
  onClose,
  order,
  reviewerId,
  reviewerName,
  reviewerRole,
}: ReviewModalProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [categories, setCategories] = useState({
    communication: 5,
    speed: 5,
    quality: 5,
    professionalism: 5,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Determine who is being reviewed
  const reviewedId = reviewerRole === 'flowerist' ? order.courierId! : order.floweristId;
  const reviewedName = reviewerRole === 'flowerist' ? order.courierName! : order.floweristName;
  const reviewedRole = reviewerRole === 'flowerist' ? 'courier' : 'flowerist';

  const handleSubmit = async () => {
    if (rating === 0) {
      showToast.error('Lütfen bir puan verin');
      return;
    }

    setIsSubmitting(true);

    try {
      await reviewService.createReview(
        order.id,
        order.orderNumber,
        reviewerId,
        reviewerName,
        reviewerRole,
        reviewedId,
        reviewedName,
        reviewedRole,
        {
          rating,
          comment: comment.trim() || undefined,
          categories,
        }
      );

      showToast.success('Değerlendirme kaydedildi', 'Teşekkür ederiz!');
      onClose();
    } catch (error: any) {
      console.error('Review error:', error);
      showToast.error('Değerlendirme kaydedilemedi', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Değerlendirme Yap
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {reviewedName} - {order.orderNumber}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
                {/* Overall Rating */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                    Genel Değerlendirme
                  </label>
                  <div className="flex items-center justify-center gap-2 p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
                    <RatingStars
                      rating={rating}
                      size="lg"
                      interactive
                      onChange={setRating}
                    />
                    <span className="text-2xl font-bold text-slate-900 dark:text-white ml-2">
                      {rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                {/* Category Ratings */}
                <div className="mb-6 space-y-4">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                    Detaylı Değerlendirme
                  </label>

                  {/* Communication */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-blue-500" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        İletişim
                      </span>
                    </div>
                    <RatingStars
                      rating={categories.communication}
                      size="sm"
                      interactive
                      onChange={(value) => setCategories({ ...categories, communication: value })}
                    />
                  </div>

                  {/* Speed */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-yellow-500" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Hız
                      </span>
                    </div>
                    <RatingStars
                      rating={categories.speed}
                      size="sm"
                      interactive
                      onChange={(value) => setCategories({ ...categories, speed: value })}
                    />
                  </div>

                  {/* Quality */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-green-500" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Kalite
                      </span>
                    </div>
                    <RatingStars
                      rating={categories.quality}
                      size="sm"
                      interactive
                      onChange={(value) => setCategories({ ...categories, quality: value })}
                    />
                  </div>

                  {/* Professionalism */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-purple-500" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Profesyonellik
                      </span>
                    </div>
                    <RatingStars
                      rating={categories.professionalism}
                      size="sm"
                      interactive
                      onChange={(value) => setCategories({ ...categories, professionalism: value })}
                    />
                  </div>
                </div>

                {/* Comment */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Yorum (Opsiyonel)
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Deneyiminizi paylaşın..."
                    rows={4}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none text-slate-900 dark:text-white placeholder-slate-400"
                    maxLength={500}
                  />
                  <p className="text-xs text-slate-500 mt-1 text-right">
                    {comment.length}/500
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="flex gap-3 p-6 border-t border-slate-200 dark:border-slate-700">
                <button
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors disabled:opacity-50"
                >
                  İptal
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || rating === 0}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl font-medium hover:from-emerald-600 hover:to-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Kaydediliyor...' : 'Gönder'}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
