import { Search, Filter, X, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { NotificationFiltersState, NotificationType, NotificationPriority, NotificationStatus, NotificationTarget } from '@/types/notification';

interface NotificationFiltersProps {
  filters: NotificationFiltersState;
  onFiltersChange: (filters: NotificationFiltersState) => void;
  onCreateClick: () => void;
  onCleanupClick: () => void;
}

export function NotificationFilters({ 
  filters, 
  onFiltersChange, 
  onCreateClick,
  onCleanupClick 
}: NotificationFiltersProps) {
  const activeFiltersCount = [
    filters.type !== 'all',
    filters.priority !== 'all',
    filters.status !== 'all',
    filters.target !== 'all',
    filters.dateFrom,
    filters.dateTo
  ].filter(Boolean).length;

  const resetFilters = () => {
    onFiltersChange({
      search: '',
      type: 'all',
      priority: 'all',
      status: 'all',
      target: 'all',
      dateFrom: '',
      dateTo: ''
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Gestion des Notifications</h2>
          {activeFiltersCount > 0 && (
            <Badge variant="secondary" className="gap-1">
              <Filter className="h-3 w-3" />
              {activeFiltersCount} filtre(s)
            </Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={onCleanupClick} className="gap-2">
            <X className="h-4 w-4" />
            Nettoyage
          </Button>
          <Button onClick={onCreateClick} className="gap-2">
            <Plus className="h-4 w-4" />
            Nouvelle Notification
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            className="pl-9"
          />
        </div>

         <Select
          value={filters.type}
          onValueChange={(value) => onFiltersChange({ ...filters, type: value as NotificationType | 'all' })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            <SelectItem value="info">Info</SelectItem>
            <SelectItem value="warning">Avertissement</SelectItem>
            <SelectItem value="success">Succès</SelectItem>
            <SelectItem value="error">Erreur</SelectItem>
            <SelectItem value="promotion">Promotion</SelectItem>
            <SelectItem value="system">Système</SelectItem>
            <SelectItem value="order">Commande</SelectItem>
            <SelectItem value="payment">Paiement</SelectItem>
            <SelectItem value="user">Utilisateur</SelectItem>
            <SelectItem value="support">Support</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.priority}
          onValueChange={(value) => onFiltersChange({ ...filters, priority: value as NotificationPriority | 'all' })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Priorité" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes priorités</SelectItem>
            <SelectItem value="low">Basse</SelectItem>
            <SelectItem value="medium">Moyenne</SelectItem>
            <SelectItem value="high">Haute</SelectItem>
            <SelectItem value="urgent">Urgente</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.status}
          onValueChange={(value) => onFiltersChange({ ...filters, status: value as NotificationStatus | 'all' })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous statuts</SelectItem>
            <SelectItem value="read">Lues</SelectItem>
            <SelectItem value="unread">Non lues</SelectItem>
            <SelectItem value="handled">Traitées</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.target}
          onValueChange={(value) => onFiltersChange({ ...filters, target: value as NotificationTarget | 'all' })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Cible" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes cibles</SelectItem>
            <SelectItem value="all">Tous les utilisateurs</SelectItem>
            <SelectItem value="sellers">Vendeurs</SelectItem>
            <SelectItem value="buyers">Acheteurs</SelectItem>
            <SelectItem value="admins">Admins</SelectItem>
            <SelectItem value="specific">Utilisateurs spécifiques</SelectItem>
          </SelectContent>
        </Select>

        {activeFiltersCount > 0 && (
          <Button variant="ghost" onClick={resetFilters} className="gap-2">
            <X className="h-4 w-4" />
            Réinitialiser
          </Button>
        )}
      </div>

      <div className="flex gap-3">
        <Input
          type="date"
          placeholder="Date début"
          value={filters.dateFrom}
          onChange={(e) => onFiltersChange({ ...filters, dateFrom: e.target.value })}
          className="w-auto"
        />
        <Input
          type="date"
          placeholder="Date fin"
          value={filters.dateTo}
          onChange={(e) => onFiltersChange({ ...filters, dateTo: e.target.value })}
          className="w-auto"
        />
      </div>
    </div>
  );
}