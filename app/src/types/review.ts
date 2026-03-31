/**
 * Review and Rating Types
 */

export interface Review {
  id: string;
  orderId: string;
  orderNumber: string;
  
  // Reviewer (değerlendiren)
  reviewerId: string;
  reviewerName: string;
  reviewerRole: 'flowerist' | 'courier';
  
  // Reviewed (değerlendirilen)
  reviewedId: string;
  reviewedName: string;
  reviewedRole: 'flowerist' | 'courier';
  
  // Rating
  rating: number; // 1-5
  
  // Review
  comment?: string;
  
  // Categories (opsiyonel detaylı değerlendirme)
  categories?: {
    communication?: number; // İletişim
    speed?: number; // Hız
    quality?: number; // Kalite
    professionalism?: number; // Profesyonellik
  };
  
  // Metadata
  createdAt: Date;
  updatedAt?: Date;
  
  // Response (değerlendirilen kişinin cevabı)
  response?: {
    comment: string;
    createdAt: Date;
  };
  
  // Status
  isPublic: boolean; // Herkese açık mı?
  isReported: boolean; // Şikayet edildi mi?
  
  version?: number; // Conflict resolution
}

export interface UserRating {
  userId: string;
  userRole: 'flowerist' | 'courier';
  
  // Overall rating
  averageRating: number;
  totalReviews: number;
  
  // Rating distribution
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  
  // Category averages
  categoryAverages?: {
    communication: number;
    speed: number;
    quality: number;
    professionalism: number;
  };
  
  // Recent reviews
  recentReviews: Review[];
  
  // Metadata
  lastReviewAt?: Date;
  updatedAt: Date;
}

export interface ReviewFormData {
  rating: number;
  comment?: string;
  categories?: {
    communication?: number;
    speed?: number;
    quality?: number;
    professionalism?: number;
  };
}
