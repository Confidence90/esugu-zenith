// src/types/notifications.ts

export type NotificationType = 
  | 'order' 
  | 'message' 
  | 'event' 
  | 'listing' 
  | 'system'
  | 'payment'
  | 'user'
  | 'support'
  | 'info'
  | 'warning'
  | 'success'
  | 'error'
  | 'promotion';


export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';
export type NotificationFilterStatus = 'all' | 'read' | 'unread' | 'handled' | 'pending';
export type NotificationStatus = 'draft' | 'scheduled' | 'sent' | 'failed' | 'read' | 'unread' | 'handled' | 'pending';
export type NotificationTarget = 'all' | 'sellers' | 'buyers' | 'admins' | 'specific';

export interface User {
  id: number;
  email: string;
  full_name: string;
  first_name?: string;
  last_name?: string;
}

export interface Notification {
  id: number;
  user: User | null;
  admin_only: boolean;
  type: NotificationType;
  content: string;
  data: Record<string, any>;
  is_read: boolean;
  is_handled: boolean;
  handled_by: User | null;
  handled_at: string | null;
  priority: NotificationPriority;
  created_at: string;
  expires_at: string | null;
  created_by?: User | null;
  
  // Champs supplémentaires pour le frontend (extraits de data)
  title?: string;
  message?: string;
  target?: NotificationTarget;
  targetUserIds?: string[];
  scheduledAt?: string;
  sentAt?: string;
  status?: NotificationStatus;
  stats?: {
    totalRecipients: number;
    delivered: number;
    read: number;
    clicked: number;
  };
}

export interface NotificationsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Notification[];
  stats: {
    total: number;
    unread: number;
    unhandled: number;
    urgent: number;
    by_type: Array<{ type: string; count: number }>;
    by_priority: Array<{ priority: string; count: number }>;
  };
}

export interface NotificationStats {
  time_periods: {
    last_24h: number;
    last_7d: number;
    last_30d: number;
  };
  by_type: Array<{ type: string; count: number }>;
  by_priority: Array<{ priority: string; count: number }>;
  handling_stats: {
    total_handled: number;
    avg_handling_time: number;
    pending_by_priority: {
      urgent: number;
      high: number;
      medium: number;
      low: number;
    };
  };
  admin_stats: {
    most_active_admins: Array<{ handled_by__email: string; count: number }>;
    notifications_sent_by_admin: Array<{ created_by__email: string; count: number }>;
  };
}

export interface CreateNotificationPayload {
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  target: NotificationTarget;
  targetUserIds?: string[];
  scheduledAt?: string;
  expiresAt?: string;
}

export interface NotificationFiltersState {
  search: string;
  type: NotificationType | 'all';
  priority: NotificationPriority | 'all';
  status: NotificationStatus | 'all';
  target: NotificationTarget | 'all';
  dateFrom: string;
  dateTo: string;
}

export interface TrendData {
  date: string;
  sent: number;
  read: number;
}

export interface AuditLog {
  id: string;
  action: 'created' | 'updated' | 'deleted' | 'sent' | 'scheduled' | 'cancelled';
  notificationTitle: string;
  performedBy: {
    name: string;
    email: string;
  };
  details: string;
  performedAt: string;
  ipAddress?: string;
}

// Statistiques transformées pour les cartes
export interface TransformedNotificationStats {
  totalNotifications: number;
  sentToday: number;
  scheduledCount: number;
  draftCount: number;
  averageReadRate: number;
  averageClickRate: number;
  recentTrend: TrendData[];
  byType: Record<NotificationType, number>;
}