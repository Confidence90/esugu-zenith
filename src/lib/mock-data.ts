// Données fictives encore utilisées par des écrans non reliés à l'API
// (pastille d'alertes, page Géographie).
import type { Alert, GeographicData } from '@/types/orders';

export const mockAlerts: Alert[] = [
  { type: 'danger', title: 'Commandes en attente urgentes', message: '5 commandes en attente depuis plus de 48h', priority: 'high', action_url: '/admin/orders?status=pending' },
  { type: 'warning', title: 'Stocks épuisés', message: '12 produits sont actuellement en rupture de stock', priority: 'medium', action_url: '/admin/products?status=out_of_stock' },
  { type: 'danger', title: 'Avis négatifs', message: '3 nouveaux avis 1-2 étoiles cette semaine', priority: 'high', action_url: '/admin/reviews?rating=low' },
  { type: 'info', title: 'Vendeurs inactifs', message: '8 vendeurs sans vente depuis 30 jours', priority: 'low', action_url: '/admin/vendors?status=inactive' }
];

export const mockGeographicData: GeographicData = {
  by_country: [
    { country: 'France', orders: 567, revenue: 78456.80, avg_order_value: 138.37 },
    { country: 'Belgique', orders: 234, revenue: 32890.50, avg_order_value: 140.56 },
    { country: 'Suisse', orders: 189, revenue: 34567.00, avg_order_value: 182.89 },
    { country: 'Canada', orders: 145, revenue: 21456.90, avg_order_value: 147.98 },
    { country: 'Luxembourg', orders: 67, revenue: 9876.50, avg_order_value: 147.41 },
    { country: 'Maroc', orders: 45, revenue: 5643.80, avg_order_value: 125.42 }
  ],
  by_location: [
    { location: 'Paris', customers: 234, orders: 456, total_spent: 67890.50 },
    { location: 'Lyon', customers: 156, orders: 289, total_spent: 43567.80 },
    { location: 'Marseille', customers: 123, orders: 234, total_spent: 34890.00 },
    { location: 'Bruxelles', customers: 98, orders: 187, total_spent: 26780.50 },
    { location: 'Genève', customers: 87, orders: 156, total_spent: 28456.90 }
  ]
};

