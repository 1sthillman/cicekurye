/**
 * Review Service
 * Değerlendirme ve yorum yönetimi
 */

import type { Review, UserRating, ReviewFormData } from '@/types/review';
import { 
  createDocument, 
  queryDocuments, 
  updateDocument,
  getDocument,
  convertTimestamp
} from '@/lib/firebase';
import {
  STORES,
  putData,
  getDataByIndex,
  getAllData,
} from '@/lib/indexedDB';
import { firebaseMonitor } from './firebaseMonitor';
import { syncEngine } from './syncEngine';

export const reviewService = {
  /**
   * Create a review
   */
  async createReview(
    orderId: string,
    orderNumber: string,
    reviewerId: string,
    reviewerName: string,
    reviewerRole: 'flowerist' | 'courier',
    reviewedId: string,
    reviewedName: string,
    reviewedRole: 'flowerist' | 'courier',
    reviewData: ReviewFormData
  ): Promise<string> {
    const review: Omit<Review, 'id'> = {
      orderId,
      orderNumber,
      reviewerId,
      reviewerName,
      reviewerRole,
      reviewedId,
      reviewedName,
      reviewedRole,
      rating: reviewData.rating,
      comment: reviewData.comment,
      categories: reviewData.categories,
      createdAt: new Date(),
      isPublic: true,
      isReported: false,
      version: 1,
    };

    // Online ise direkt Firebase'e yaz
    if (navigator.onLine) {
      try {
        const reviewId = await createDocument('reviews', review);
        firebaseMonitor.trackWrite();
        
        // IndexedDB'ye de kaydet
        await putData(STORES.REVIEWS, { ...review, id: reviewId });
        
        // Update user rating
        await this.updateUserRating(reviewedId, reviewedRole);
        
        return reviewId;
      } catch (error) {
        console.error('❌ Review creation error:', error);
        throw error;
      }
    } else {
      // Offline ise sync engine'e ekle
      const tempId = `temp_review_${Date.now()}`;
      await syncEngine.add('create', 'reviews', { ...review, id: tempId }, 'normal');
      return tempId;
    }
  },

  /**
   * Get reviews for a user
   */
  async getReviewsForUser(userId: string, userRole: 'flowerist' | 'courier'): Promise<Review[]> {
    try {
      // IndexedDB'den dene
      const cachedReviews = await getDataByIndex<Review>(STORES.REVIEWS, 'reviewedId', userId);
      
      if (cachedReviews.length > 0) {
        firebaseMonitor.trackCacheHit();
        return cachedReviews.sort((a, b) => {
          const dateA = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
          const dateB = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
          return dateB.getTime() - dateA.getTime();
        });
      }

      // Firebase'den çek
      const reviews = await queryDocuments(
        'reviews',
        [
          { field: 'reviewedId', operator: '==', value: userId },
          { field: 'isPublic', operator: '==', value: true },
        ],
        'createdAt',
        'desc',
        50
      );

      firebaseMonitor.trackRead(reviews.length);

      const formattedReviews = reviews.map(review => ({
        ...review,
        createdAt: convertTimestamp(review.createdAt) || new Date(),
        updatedAt: review.updatedAt ? convertTimestamp(review.updatedAt) : undefined,
      })) as Review[];

      // IndexedDB'ye kaydet
      for (const review of formattedReviews) {
        await putData(STORES.REVIEWS, review);
      }

      return formattedReviews;
    } catch (error) {
      console.error('❌ Get reviews error:', error);
      return [];
    }
  },

  /**
   * Get reviews by reviewer
   */
  async getReviewsByReviewer(reviewerId: string): Promise<Review[]> {
    try {
      const reviews = await queryDocuments(
        'reviews',
        [{ field: 'reviewerId', operator: '==', value: reviewerId }],
        'createdAt',
        'desc',
        50
      );

      firebaseMonitor.trackRead(reviews.length);

      return reviews.map(review => ({
        ...review,
        createdAt: convertTimestamp(review.createdAt) || new Date(),
      })) as Review[];
    } catch (error) {
      console.error('❌ Get reviews by reviewer error:', error);
      return [];
    }
  },

  /**
   * Check if user can review an order
   */
  async canReviewOrder(orderId: string, reviewerId: string): Promise<boolean> {
    try {
      // Check if review already exists
      const existingReviews = await queryDocuments(
        'reviews',
        [
          { field: 'orderId', operator: '==', value: orderId },
          { field: 'reviewerId', operator: '==', value: reviewerId },
        ]
      );

      return existingReviews.length === 0;
    } catch (error) {
      console.error('❌ Can review check error:', error);
      return false;
    }
  },

  /**
   * Update user rating (aggregate)
   */
  async updateUserRating(userId: string, userRole: 'flowerist' | 'courier'): Promise<void> {
    try {
      const reviews = await this.getReviewsForUser(userId, userRole);

      if (reviews.length === 0) {
        return;
      }

      // Calculate average rating
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / reviews.length;

      // Calculate rating distribution
      const ratingDistribution = {
        1: reviews.filter(r => r.rating === 1).length,
        2: reviews.filter(r => r.rating === 2).length,
        3: reviews.filter(r => r.rating === 3).length,
        4: reviews.filter(r => r.rating === 4).length,
        5: reviews.filter(r => r.rating === 5).length,
      };

      // Calculate category averages
      const categoryAverages = {
        communication: 0,
        speed: 0,
        quality: 0,
        professionalism: 0,
      };

      let categoryCount = 0;
      reviews.forEach(review => {
        if (review.categories) {
          if (review.categories.communication) {
            categoryAverages.communication += review.categories.communication;
          }
          if (review.categories.speed) {
            categoryAverages.speed += review.categories.speed;
          }
          if (review.categories.quality) {
            categoryAverages.quality += review.categories.quality;
          }
          if (review.categories.professionalism) {
            categoryAverages.professionalism += review.categories.professionalism;
          }
          categoryCount++;
        }
      });

      if (categoryCount > 0) {
        categoryAverages.communication /= categoryCount;
        categoryAverages.speed /= categoryCount;
        categoryAverages.quality /= categoryCount;
        categoryAverages.professionalism /= categoryCount;
      }

      // Update user document
      await updateDocument('users', userId, {
        rating: Math.round(averageRating * 10) / 10, // 1 decimal
        totalReviews: reviews.length,
        ratingDistribution,
        categoryAverages: categoryCount > 0 ? categoryAverages : undefined,
        lastReviewAt: new Date(),
      });

      firebaseMonitor.trackWrite();
    } catch (error) {
      console.error('❌ Update user rating error:', error);
    }
  },

  /**
   * Add response to review
   */
  async addResponse(reviewId: string, responseComment: string): Promise<void> {
    try {
      await updateDocument('reviews', reviewId, {
        response: {
          comment: responseComment,
          createdAt: new Date(),
        },
        updatedAt: new Date(),
      });

      firebaseMonitor.trackWrite();
    } catch (error) {
      console.error('❌ Add response error:', error);
      throw error;
    }
  },

  /**
   * Report review
   */
  async reportReview(reviewId: string): Promise<void> {
    try {
      await updateDocument('reviews', reviewId, {
        isReported: true,
        updatedAt: new Date(),
      });

      firebaseMonitor.trackWrite();
    } catch (error) {
      console.error('❌ Report review error:', error);
      throw error;
    }
  },

  /**
   * Get user rating summary
   */
  async getUserRatingSummary(userId: string, userRole: 'flowerist' | 'courier'): Promise<UserRating | null> {
    try {
      const reviews = await this.getReviewsForUser(userId, userRole);

      if (reviews.length === 0) {
        return null;
      }

      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / reviews.length;

      const ratingDistribution = {
        1: reviews.filter(r => r.rating === 1).length,
        2: reviews.filter(r => r.rating === 2).length,
        3: reviews.filter(r => r.rating === 3).length,
        4: reviews.filter(r => r.rating === 4).length,
        5: reviews.filter(r => r.rating === 5).length,
      };

      const categoryAverages = {
        communication: 0,
        speed: 0,
        quality: 0,
        professionalism: 0,
      };

      let categoryCount = 0;
      reviews.forEach(review => {
        if (review.categories) {
          if (review.categories.communication) categoryAverages.communication += review.categories.communication;
          if (review.categories.speed) categoryAverages.speed += review.categories.speed;
          if (review.categories.quality) categoryAverages.quality += review.categories.quality;
          if (review.categories.professionalism) categoryAverages.professionalism += review.categories.professionalism;
          categoryCount++;
        }
      });

      if (categoryCount > 0) {
        categoryAverages.communication /= categoryCount;
        categoryAverages.speed /= categoryCount;
        categoryAverages.quality /= categoryCount;
        categoryAverages.professionalism /= categoryCount;
      }

      return {
        userId,
        userRole,
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: reviews.length,
        ratingDistribution,
        categoryAverages: categoryCount > 0 ? categoryAverages : undefined,
        recentReviews: reviews.slice(0, 5),
        lastReviewAt: reviews[0]?.createdAt,
        updatedAt: new Date(),
      };
    } catch (error) {
      console.error('❌ Get user rating summary error:', error);
      return null;
    }
  },
};
