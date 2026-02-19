// src/types/reviews.ts
export interface Review {
  id: number;
  reviewer: number; // ID de l'utilisateur
  reviewer_details?: { // Détails de l'utilisateur (optionnel)
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    avatar?: string;
  };
  reviewed: number; // ID de l'utilisateur évalué
  reviewed_details?: { // Détails de l'utilisateur évalué (optionnel)
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    avatar?: string;
  };
  rating: number;
  comment: string;
  review_type: 'product' | 'seller' | 'buyer' | 'platform';
  is_verified_purchase: boolean;
  seller_reply?: string;
  reply_date?: string;
  helpful_count: number;
  not_helpful_count: number;
  is_edited: boolean;
  edit_date?: string;
  is_hidden: boolean;
  hidden_reason?: string;
  created_at: string;
}

export interface ReviewStats {
  total_reviews: number;
  average_rating: number;
  verified_purchases: number;
  verified_percentage: number;
  recent_reviews: number;
  pending_replies: number;
  response_rate: number;
}

export interface ReviewTypeStats {
  count: number;
  average_rating: number;
  verified_count: number;
}

export interface ReviewsByType {
  product: ReviewTypeStats;
  seller: ReviewTypeStats;
  buyer: ReviewTypeStats;
  platform: ReviewTypeStats;
}

export interface TopSeller {
  id: number;
  shop_name: string;
  average_rating: number;
  total_reviews: number;
  avatar?: string;
}

export interface ReviewDashboard {
  global_stats: ReviewStats;
  by_type: ReviewsByType;
  rating_distribution: Record<number, number>;
  top_sellers: TopSeller[];
  trends: {
    daily_stats: { date: string; count: number; avg_rating: number }[];
    trend: { daily_change: number; rating_change: number; direction: string };
  };
}

export type ReviewFilterType = 'product' | 'seller' | 'buyer' | 'platform' | 'all';
export type ModerationAction = 'delete' | 'hide' | 'unhide';