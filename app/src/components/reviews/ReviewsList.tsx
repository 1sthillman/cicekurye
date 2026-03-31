import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, MessageSquare, Calendar, User } from 'lucide-react';
import { RatingStars } from './RatingStars';
import { reviewService } from '@/services/reviewService';
import type { Review } from '@/types/review';

interface ReviewsListProps {
  userId: string;
  userRole: 'flowerist' | 'courier';
  limit?: number;
}

export function ReviewsList({ userId, userRole, limit }: ReviewsListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReviews();
  }, [userId]);

  const loadReviews = async () => {
    setIsLoading(true);
    try {
      const data = await reviewService.getReviewsForUser(userId, userRole);
      setReviews(limit ? data.slice(0, limit) : data);
    } catch (error) {
      console.error('Load reviews error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500" />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <Star className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
        <p className="text-slate-600 dark:text-slate-400">
          Henüz değerlendirme yok
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review, index) => (
        <motion.div
          key={review.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow"
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white">
                  {review.reviewerName}
                </h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Calendar className="w-3 h-3" />
                  {formatDate(review.createdAt)}
                </div>
              </div>
            </div>
            <RatingStars rating={review.rating} size="sm" showNumber />
          </div>

          {/* Category Ratings */}
          {review.categories && (
            <div className="grid grid-cols-2 gap-3 mb-4">
              {review.categories.communication && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">İletişim</span>
                  <RatingStars rating={review.categories.communication} size="sm" />
                </div>
              )}
              {review.categories.speed && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Hız</span>
                  <RatingStars rating={review.categories.speed} size="sm" />
                </div>
              )}
              {review.categories.quality && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Kalite</span>
                  <RatingStars rating={review.categories.quality} size="sm" />
                </div>
              )}
              {review.categories.professionalism && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Profesyonellik</span>
                  <RatingStars rating={review.categories.professionalism} size="sm" />
                </div>
              )}
            </div>
          )}

          {/* Comment */}
          {review.comment && (
            <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <MessageSquare className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {review.comment}
                </p>
              </div>
            </div>
          )}

          {/* Response */}
          {review.response && (
            <div className="mt-4 ml-6 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4 border-l-4 border-emerald-500">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                Yanıt
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {review.response.comment}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {formatDate(review.response.createdAt)}
              </p>
            </div>
          )}

          {/* Order Number */}
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sipariş: {review.orderNumber}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
