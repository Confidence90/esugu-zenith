// Libellés et couleurs des statuts affichés dans l'administration.

/** Statuts de commande. */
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

/** Types d'avis. */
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
