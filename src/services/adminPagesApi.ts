// Données réelles des pages Finances, Transactions, Modération, Événements, Sécurité, Géographie
// et des alertes (routes /api/administration/… et /api/commandes/stats/admin/…).
import { API_BASE_URL } from '@/config/api';
import type { Alert, GeographicData } from '@/types/orders';

const getAuthToken = (): string | null =>
  localStorage.getItem('access_token') ||
  localStorage.getItem('admin_access_token') ||
  sessionStorage.getItem('access_token');

type Params = Record<string, string | number | undefined>;

const buildUrl = (path: string, params?: Params) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== '' && value !== 'all') query.append(key, String(value));
  });
  const qs = query.toString();
  return `${API_BASE_URL}${path}${qs ? `?${qs}` : ''}`;
};

async function request<T>(path: string, params?: Params, init?: RequestInit): Promise<T> {
  const token = getAuthToken();
  if (!token) throw new Error('Non authentifié');
  const response = await fetch(buildUrl(path, params), {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || body.detail || `Erreur HTTP ${response.status}`);
  }
  return response.json();
}

async function download(path: string, params: Params, filename: string) {
  const token = getAuthToken();
  if (!token) throw new Error('Non authentifié');
  const response = await fetch(buildUrl(path, params), { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export interface Paginated {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export type TransactionStatusGroup = 'paid' | 'pending' | 'failed' | 'refunded';

export interface AdminTransaction {
  id: number;
  created_at: string;
  order_number: string | null;
  listing: string;
  buyer: string;
  seller: string;
  amount: number;
  commission: number;
  net_amount: number;
  method: string;
  status: string;
  status_label: string;
  status_group: TransactionStatusGroup;
}

export interface TransactionSummary {
  total_amount: number;
  commission: number;
  net_amount: number;
  pending_amount: number;
  transactions: number;
  paid_transactions: number;
  success_rate: number | null;
}

export interface FinancesResponse {
  summary: TransactionSummary;
  results: AdminTransaction[];
}

export interface TransactionsResponse extends Paginated {
  summary: TransactionSummary;
  methods: string[];
  results: AdminTransaction[];
}

export interface AdminDiscussion {
  id: number;
  title: string;
  discussion_type: string;
  participants: { id: number; name: string; email: string }[];
  last_message: string;
  last_message_at: string | null;
  message_count: number;
  is_active: boolean;
  updated_at: string;
}

export interface DiscussionsResponse extends Paginated {
  stats: { total: number; active: number; blocked: number; messages_last_7_days: number };
  results: AdminDiscussion[];
}

export type EventStatus = 'planned' | 'live' | 'ended' | 'cancelled';

export interface AdminEvent {
  id: number;
  title: string;
  organizer: string;
  organizer_email: string;
  start_time: string;
  end_time: string | null;
  status: EventStatus;
  status_label: string;
  listings_count: number;
  messages_count: number;
  stream_url: string | null;
}

export interface EventsResponse extends Paginated {
  stats: Record<EventStatus | 'total', number>;
  results: AdminEvent[];
}

export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface SecurityEventRow {
  id: number;
  type: string;
  type_label: string;
  severity: Severity;
  email: string;
  ip_address: string | null;
  details: string;
  created_at: string;
}

export interface SecurityResponse extends Paginated {
  stats: { failed_logins_24h: number; high_severity_7d: number; inactive_accounts: number; admin_actions_7d: number };
  results: SecurityEventRow[];
  admin_logs: { id: number; admin: string; action: string; details: string; created_at: string }[];
}

export interface AlertsResponse {
  alerts: Alert[];
  total_alerts: number;
  high_priority_alerts: number;
}

export const adminPagesApi = {
  getFinances: (params: { period?: string; status?: string }) =>
    request<FinancesResponse>('/administration/finances/', params),

  getTransactions: (params: { search?: string; status?: string; method?: string; page?: number }) =>
    request<TransactionsResponse>('/administration/transactions/', params),

  exportTransactions: (params: { search?: string; status?: string; method?: string; period?: string }) =>
    download('/administration/transactions/export/', params, 'transactions.csv'),

  getDiscussions: (params: { search?: string; status?: string; page?: number }) =>
    request<DiscussionsResponse>('/administration/discussions/', params),

  setDiscussionActive: (id: number, isActive: boolean) =>
    request<AdminDiscussion>(`/administration/discussions/${id}/`, undefined, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive }),
    }),

  getEvents: (params: { search?: string; status?: string; page?: number }) =>
    request<EventsResponse>('/administration/events/', params),

  deleteEvent: async (id: number) => {
    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/administration/admin-delete-event/${id}/`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
  },

  getSecurity: (params: { severity?: string; page?: number }) =>
    request<SecurityResponse>('/administration/security/', params),

  getAlerts: () => request<AlertsResponse>('/commandes/stats/admin/alerts/'),

  getGeographic: () => request<GeographicData>('/commandes/stats/admin/geographic/'),
};
