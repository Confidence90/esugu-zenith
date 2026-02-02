//src/lib/mock-reviews.ts
import { Review, ReviewDashboard, TopSeller } from '@/types/reviews';

export const mockReviews: Review[] = [
  {
    id: 1,
    reviewer: { id: 1, email: 'jean.dupont@email.com', first_name: 'Jean', last_name: 'Dupont' },
    reviewed: { id: 10, email: 'techstore@shop.com', first_name: 'Tech', last_name: 'Store' },
    rating: 5,
    comment: 'Excellent vendeur ! Produit conforme à la description, livraison rapide. Je recommande vivement.',
    review_type: 'product',
    is_verified_purchase: true,
    seller_reply: 'Merci beaucoup pour votre avis ! Nous sommes ravis que vous soyez satisfait.',
    reply_date: '2024-12-11T10:00:00Z',
    helpful_count: 12,
    not_helpful_count: 1,
    is_edited: false,
    is_hidden: false,
    created_at: '2024-12-10T14:30:00Z'
  },
  {
    id: 2,
    reviewer: { id: 2, email: 'marie.martin@email.com', first_name: 'Marie', last_name: 'Martin' },
    reviewed: { id: 11, email: 'digitaldreams@shop.com', first_name: 'Digital', last_name: 'Dreams' },
    rating: 4,
    comment: 'Bon produit dans l\'ensemble. L\'emballage aurait pu être meilleur mais le produit est arrivé en bon état.',
    review_type: 'product',
    is_verified_purchase: true,
    helpful_count: 8,
    not_helpful_count: 2,
    is_edited: false,
    is_hidden: false,
    created_at: '2024-12-09T11:20:00Z'
  },
  {
    id: 3,
    reviewer: { id: 3, email: 'pierre.bernard@email.com', first_name: 'Pierre', last_name: 'Bernard' },
    reviewed: { id: 10, email: 'techstore@shop.com', first_name: 'Tech', last_name: 'Store' },
    rating: 2,
    comment: 'Déçu par la qualité. Le produit ne correspond pas à ce qui était annoncé. Retard de livraison en plus.',
    review_type: 'product',
    is_verified_purchase: true,
    helpful_count: 15,
    not_helpful_count: 3,
    is_edited: false,
    is_hidden: false,
    created_at: '2024-12-08T16:45:00Z'
  },
  {
    id: 4,
    reviewer: { id: 4, email: 'sophie.leroy@email.com', first_name: 'Sophie', last_name: 'Leroy' },
    reviewed: { id: 12, email: 'gadgetgalaxy@shop.com', first_name: 'Gadget', last_name: 'Galaxy' },
    rating: 5,
    comment: 'Service client exceptionnel ! Ils ont résolu mon problème en quelques heures. Bravo !',
    review_type: 'seller',
    is_verified_purchase: true,
    seller_reply: 'Merci Sophie ! Votre satisfaction est notre priorité.',
    reply_date: '2024-12-08T09:00:00Z',
    helpful_count: 20,
    not_helpful_count: 0,
    is_edited: false,
    is_hidden: false,
    created_at: '2024-12-07T14:00:00Z'
  },
  {
    id: 5,
    reviewer: { id: 5, email: 'lucas.moreau@email.com', first_name: 'Lucas', last_name: 'Moreau' },
    reviewed: { id: 0, email: 'admin@e-sugu.com', first_name: 'E-Sugu', last_name: 'Platform' },
    rating: 4,
    comment: 'Plateforme intuitive et facile à utiliser. Quelques améliorations possibles sur le filtrage des produits.',
    review_type: 'platform',
    is_verified_purchase: false,
    helpful_count: 5,
    not_helpful_count: 1,
    is_edited: false,
    is_hidden: false,
    created_at: '2024-12-06T10:30:00Z'
  },
  {
    id: 6,
    reviewer: { id: 6, email: 'emma.petit@email.com', first_name: 'Emma', last_name: 'Petit' },
    reviewed: { id: 11, email: 'digitaldreams@shop.com', first_name: 'Digital', last_name: 'Dreams' },
    rating: 1,
    comment: 'Arnaque ! Produit jamais reçu malgré plusieurs relances. À éviter absolument.',
    review_type: 'product',
    is_verified_purchase: false,
    helpful_count: 25,
    not_helpful_count: 2,
    is_edited: false,
    is_hidden: false,
    created_at: '2024-12-05T08:15:00Z'
  },
  {
    id: 7,
    reviewer: { id: 10, email: 'techstore@shop.com', first_name: 'Tech', last_name: 'Store' },
    reviewed: { id: 1, email: 'jean.dupont@email.com', first_name: 'Jean', last_name: 'Dupont' },
    rating: 5,
    comment: 'Acheteur sérieux, paiement rapide. Transaction parfaite !',
    review_type: 'buyer',
    is_verified_purchase: true,
    helpful_count: 3,
    not_helpful_count: 0,
    is_edited: false,
    is_hidden: false,
    created_at: '2024-12-11T11:00:00Z'
  },
  {
    id: 8,
    reviewer: { id: 7, email: 'antoine.garcia@email.com', first_name: 'Antoine', last_name: 'Garcia' },
    reviewed: { id: 0, email: 'admin@e-sugu.com', first_name: 'E-Sugu', last_name: 'Platform' },
    rating: 5,
    comment: 'Meilleure plateforme de vente en ligne ! Interface moderne et transactions sécurisées.',
    review_type: 'platform',
    is_verified_purchase: false,
    helpful_count: 18,
    not_helpful_count: 0,
    is_edited: false,
    is_hidden: false,
    created_at: '2024-12-04T15:00:00Z'
  }
];

export const mockTopSellers: TopSeller[] = [
  { id: 10, shop_name: 'TechStore Pro', average_rating: 4.8, total_reviews: 234 },
  { id: 11, shop_name: 'Digital Dreams', average_rating: 4.5, total_reviews: 189 },
  { id: 12, shop_name: 'Gadget Galaxy', average_rating: 4.7, total_reviews: 156 },
  { id: 13, shop_name: 'Smart Solutions', average_rating: 4.3, total_reviews: 98 },
  { id: 14, shop_name: 'ElectroPlanet', average_rating: 4.6, total_reviews: 87 }
];

export const mockReviewDashboard: ReviewDashboard = {
  global_stats: {
    total_reviews: 1456,
    average_rating: 4.2,
    verified_purchases: 1123,
    verified_percentage: 77.1,
    recent_reviews: 89,
    pending_replies: 34,
    response_rate: 68.5
  },
  by_type: {
    product: { count: 892, average_rating: 4.1, verified_count: 756 },
    seller: { count: 312, average_rating: 4.4, verified_count: 289 },
    buyer: { count: 156, average_rating: 4.6, verified_count: 78 },
    platform: { count: 96, average_rating: 4.3, verified_count: 0 }
  },
  rating_distribution: {
    1: 45,
    2: 78,
    3: 156,
    4: 423,
    5: 754
  },
  top_sellers: mockTopSellers,
  trends: {
    daily_stats: [
      { date: '2024-12-05', count: 12, avg_rating: 4.1 },
      { date: '2024-12-06', count: 18, avg_rating: 4.3 },
      { date: '2024-12-07', count: 15, avg_rating: 4.0 },
      { date: '2024-12-08', count: 22, avg_rating: 4.4 },
      { date: '2024-12-09', count: 19, avg_rating: 4.2 },
      { date: '2024-12-10', count: 25, avg_rating: 4.5 },
      { date: '2024-12-11', count: 21, avg_rating: 4.3 }
    ],
    trend: { daily_change: 2.5, rating_change: 0.15, direction: 'up' }
  }
};

export const reviewTypeLabels: Record<string, string> = {
  product: 'Produit',
  seller: 'Vendeur',
  buyer: 'Acheteur',
  platform: 'Plateforme'
};

export const reviewTypeColors: Record<string, string> = {
  product: 'bg-primary/20 text-primary border-primary/30',
  seller: 'bg-chart-4/20 text-chart-4 border-chart-4/30',
  buyer: 'bg-chart-5/20 text-chart-5 border-chart-5/30',
  platform: 'bg-info/20 text-info border-info/30'
};