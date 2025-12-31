import { Order, DashboardStats, Alert, GeographicData, TimeSeriesData, ProductStats } from '@/types/orders';

export const mockOrders: Order[] = [
  {
    id: 1,
    order_number: 'ORD-2024-001',
    user: { id: 1, email: 'jean.dupont@email.com', first_name: 'Jean', last_name: 'Dupont', phone: '+33612345678' },
    status: 'delivered',
    total_price: 156.99,
    shipping_country: 'France',
    shipping_method: 'Express',
    is_packaged: true,
    created_at: '2024-12-10T14:30:00Z',
    updated_at: '2024-12-11T10:00:00Z',
    items: [
      { id: 1, listing_id: 101, listing_title: 'iPhone 14 Pro Case', quantity: 2, price: 29.99, subtotal: 59.98 },
      { id: 2, listing_id: 102, listing_title: 'AirPods Pro 2', quantity: 1, price: 97.01, subtotal: 97.01 }
    ]
  },
  {
    id: 2,
    order_number: 'ORD-2024-002',
    user: { id: 2, email: 'marie.martin@email.com', first_name: 'Marie', last_name: 'Martin', phone: '+33698765432' },
    status: 'processing',
    total_price: 89.50,
    shipping_country: 'Belgique',
    shipping_method: 'Standard',
    is_packaged: false,
    created_at: '2024-12-11T09:15:00Z',
    updated_at: '2024-12-11T09:15:00Z',
    items: [
      { id: 3, listing_id: 103, listing_title: 'Wireless Mouse Logitech', quantity: 1, price: 49.50, subtotal: 49.50 },
      { id: 4, listing_id: 104, listing_title: 'USB-C Cable 2m', quantity: 4, price: 10.00, subtotal: 40.00 }
    ]
  },
  {
    id: 3,
    order_number: 'ORD-2024-003',
    user: { id: 3, email: 'pierre.bernard@email.com', first_name: 'Pierre', last_name: 'Bernard' },
    status: 'pending',
    total_price: 234.00,
    shipping_country: 'Suisse',
    shipping_method: 'Express',
    is_packaged: false,
    created_at: '2024-12-11T11:45:00Z',
    updated_at: '2024-12-11T11:45:00Z',
    items: [
      { id: 5, listing_id: 105, listing_title: 'Samsung Galaxy Watch 6', quantity: 1, price: 234.00, subtotal: 234.00 }
    ]
  },
  {
    id: 4,
    order_number: 'ORD-2024-004',
    user: { id: 4, email: 'sophie.leroy@email.com', first_name: 'Sophie', last_name: 'Leroy', phone: '+33645678901' },
    status: 'shipped',
    total_price: 567.80,
    shipping_country: 'France',
    shipping_method: 'Express',
    is_packaged: true,
    created_at: '2024-12-09T16:20:00Z',
    updated_at: '2024-12-10T08:00:00Z',
    items: [
      { id: 6, listing_id: 106, listing_title: 'MacBook Air M2 Case', quantity: 1, price: 79.00, subtotal: 79.00 },
      { id: 7, listing_id: 107, listing_title: 'Magic Keyboard', quantity: 1, price: 299.00, subtotal: 299.00 },
      { id: 8, listing_id: 108, listing_title: 'Magic Trackpad', quantity: 1, price: 189.80, subtotal: 189.80 }
    ]
  },
  {
    id: 5,
    order_number: 'ORD-2024-005',
    user: { id: 5, email: 'lucas.moreau@email.com', first_name: 'Lucas', last_name: 'Moreau' },
    status: 'cancelled',
    total_price: 45.00,
    shipping_country: 'France',
    shipping_method: 'Standard',
    is_packaged: false,
    created_at: '2024-12-08T10:00:00Z',
    updated_at: '2024-12-08T15:30:00Z',
    items: [
      { id: 9, listing_id: 109, listing_title: 'Phone Stand Adjustable', quantity: 3, price: 15.00, subtotal: 45.00 }
    ]
  },
  {
    id: 6,
    order_number: 'ORD-2024-006',
    user: { id: 6, email: 'emma.petit@email.com', first_name: 'Emma', last_name: 'Petit', phone: '+33678901234' },
    status: 'ready_to_ship',
    total_price: 189.99,
    shipping_country: 'Canada',
    shipping_method: 'International',
    is_packaged: true,
    created_at: '2024-12-10T08:30:00Z',
    updated_at: '2024-12-11T06:00:00Z',
    items: [
      { id: 10, listing_id: 110, listing_title: 'Sony WH-1000XM5', quantity: 1, price: 189.99, subtotal: 189.99 }
    ]
  }
];

export const mockDashboardStats: DashboardStats = {
  overview: {
    total_orders: 1247,
    total_revenue: 156890.50,
    orders_last_7_days: 89,
    revenue_last_7_days: 12450.00,
    avg_order_value: 125.83
  },
  status_distribution: {
    'En attente': 23,
    'Confirmé': 45,
    'En traitement': 67,
    'Prêt à expédier': 34,
    'Expédié': 156,
    'Livré': 892,
    'Annulé': 18,
    'Remboursé': 12
  },
  daily_trends: [
    { date: '2024-12-05', orders: 12, revenue: 1456.80 },
    { date: '2024-12-06', orders: 18, revenue: 2234.50 },
    { date: '2024-12-07', orders: 15, revenue: 1890.00 },
    { date: '2024-12-08', orders: 8, revenue: 945.00 },
    { date: '2024-12-09', orders: 14, revenue: 1678.90 },
    { date: '2024-12-10', orders: 22, revenue: 2890.40 },
    { date: '2024-12-11', orders: 19, revenue: 2345.60 }
  ],
  top_vendors: [
    { email: 'vendor1@shop.com', name: 'TechStore Pro', total_orders: 234, total_revenue: 34567.80, avg_order_value: 147.73 },
    { email: 'vendor2@shop.com', name: 'Digital Dreams', total_orders: 189, total_revenue: 28900.50, avg_order_value: 152.91 },
    { email: 'vendor3@shop.com', name: 'Gadget Galaxy', total_orders: 156, total_revenue: 21456.00, avg_order_value: 137.54 },
    { email: 'vendor4@shop.com', name: 'Smart Solutions', total_orders: 134, total_revenue: 18234.90, avg_order_value: 136.08 },
    { email: 'vendor5@shop.com', name: 'ElectroPlanet', total_orders: 98, total_revenue: 14567.00, avg_order_value: 148.64 }
  ],
  top_products: [
    { id: 1, title: 'iPhone 15 Pro Max Case', category: 'Accessoires', price: 39.99, seller: 'TechStore Pro', total_quantity_sold: 456, total_orders: 423, total_revenue: 18235.77, unique_customers: 398 },
    { id: 2, title: 'AirPods Pro 2nd Gen', category: 'Audio', price: 249.00, seller: 'Digital Dreams', total_quantity_sold: 234, total_orders: 234, total_revenue: 58266.00, unique_customers: 221 },
    { id: 3, title: 'Samsung Galaxy S24 Ultra', category: 'Smartphones', price: 1199.00, seller: 'Gadget Galaxy', total_quantity_sold: 89, total_orders: 89, total_revenue: 106711.00, unique_customers: 87 },
    { id: 4, title: 'MacBook Air M3', category: 'Laptops', price: 1099.00, seller: 'Smart Solutions', total_quantity_sold: 67, total_orders: 67, total_revenue: 73633.00, unique_customers: 65 },
    { id: 5, title: 'Sony WH-1000XM5', category: 'Audio', price: 349.00, seller: 'ElectroPlanet', total_quantity_sold: 156, total_orders: 156, total_revenue: 54444.00, unique_customers: 148 }
  ]
};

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

export const mockTimeSeriesData: TimeSeriesData = {
  period: 'day',
  days: 30,
  start_date: '2024-11-11',
  end_date: '2024-12-11',
  data: Array.from({ length: 30 }, (_, i) => {
    const date = new Date('2024-11-11');
    date.setDate(date.getDate() + i);
    return {
      period: date.toISOString().split('T')[0],
      orders: Math.floor(Math.random() * 30) + 10,
      revenue: Math.floor(Math.random() * 5000) + 1000,
      avg_order_value: Math.floor(Math.random() * 50) + 100,
      unique_customers: Math.floor(Math.random() * 25) + 8
    };
  })
};

export const statusColors: Record<string, string> = {
  pending: 'bg-warning/20 text-warning border-warning/30',
  confirmed: 'bg-info/20 text-info border-info/30',
  processing: 'bg-primary/20 text-primary border-primary/30',
  ready_to_ship: 'bg-chart-4/20 text-chart-4 border-chart-4/30',
  shipped: 'bg-chart-5/20 text-chart-5 border-chart-5/30',
  delivered: 'bg-success/20 text-success border-success/30',
  cancelled: 'bg-destructive/20 text-destructive border-destructive/30',
  refunded: 'bg-muted-foreground/20 text-muted-foreground border-muted-foreground/30'
};

export const statusLabels: Record<string, string> = {
  pending: 'En attente',
  confirmed: 'Confirmé',
  processing: 'En traitement',
  ready_to_ship: 'Prêt à expédier',
  shipped: 'Expédié',
  delivered: 'Livré',
  cancelled: 'Annulé',
  refunded: 'Remboursé'
};
