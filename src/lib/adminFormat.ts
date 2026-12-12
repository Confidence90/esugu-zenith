// Mise en forme partagée par les pages Finances, Transactions, Modération, Événements et Sécurité.
import type { TransactionStatusGroup } from '@/services/adminPagesApi';

export const formatFCFA = (value: number | null | undefined) =>
  `${Math.round(value || 0).toLocaleString('fr-FR')} FCFA`;

export const formatDate = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleDateString('fr-FR') : '—';

export const formatDateTime = (value: string | null | undefined) =>
  value
    ? new Date(value).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';

export const transactionGroupLabels: Record<TransactionStatusGroup, string> = {
  paid: 'Payée',
  pending: 'En attente',
  failed: 'Échouée',
  refunded: 'Remboursée',
};

export const transactionGroupClasses: Record<TransactionStatusGroup, string> = {
  paid: 'bg-success/10 text-success border-success/20',
  pending: 'bg-warning/10 text-warning border-warning/20',
  failed: 'bg-destructive/10 text-destructive border-destructive/20',
  refunded: 'bg-muted text-muted-foreground border-border',
};

export const paymentMethodLabel = (method: string) =>
  ({ card: 'Carte bancaire', stripe: 'Carte (Stripe)', mobile_money: 'Mobile Money', orange_money: 'Orange Money', cash: 'Espèces' } as Record<string, string>)[method] ||
  method || '—';
