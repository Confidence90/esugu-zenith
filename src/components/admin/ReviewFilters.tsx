//src/components/admin/ReviewFilters.tsx
import { Search, Filter, X, Download } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ReviewFilterType } from '@/types/reviews';

interface ReviewFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  type: ReviewFilterType;
  onTypeChange: (value: ReviewFilterType) => void;
  rating: string;
  onRatingChange: (value: string) => void;
  verified: string;
  onVerifiedChange: (value: string) => void;
  hasReply: string;
  onHasReplyChange: (value: string) => void;
  onClearFilters: () => void;
  onExport: () => void;
  activeFiltersCount: number;
}

export function ReviewFilters({
  search,
  onSearchChange,
  type,
  onTypeChange,
  rating,
  onRatingChange,
  verified,
  onVerifiedChange,
  hasReply,
  onHasReplyChange,
  onClearFilters,
  onExport,
  activeFiltersCount
}: ReviewFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par commentaire, email, nom..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Type Filter */}
        <Select value={type} onValueChange={(v) => onTypeChange(v as ReviewFilterType)}>
          <SelectTrigger className="w-full lg:w-40">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            <SelectItem value="product">Produit</SelectItem>
            <SelectItem value="seller">Vendeur</SelectItem>
            <SelectItem value="buyer">Acheteur</SelectItem>
            <SelectItem value="platform">Plateforme</SelectItem>
          </SelectContent>
        </Select>

        {/* Rating Filter */}
        <Select value={rating} onValueChange={onRatingChange}>
          <SelectTrigger className="w-full lg:w-40">
            <SelectValue placeholder="Note" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les notes</SelectItem>
            <SelectItem value="5">5 étoiles</SelectItem>
            <SelectItem value="4">4 étoiles</SelectItem>
            <SelectItem value="3">3 étoiles</SelectItem>
            <SelectItem value="2">2 étoiles</SelectItem>
            <SelectItem value="1">1 étoile</SelectItem>
          </SelectContent>
        </Select>

        {/* Verified Filter */}
        <Select value={verified} onValueChange={onVerifiedChange}>
          <SelectTrigger className="w-full lg:w-44">
            <SelectValue placeholder="Achat vérifié" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="true">Achats vérifiés</SelectItem>
            <SelectItem value="false">Non vérifiés</SelectItem>
          </SelectContent>
        </Select>

        {/* Has Reply Filter */}
        <Select value={hasReply} onValueChange={onHasReplyChange}>
          <SelectTrigger className="w-full lg:w-40">
            <SelectValue placeholder="Réponse" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="true">Avec réponse</SelectItem>
            <SelectItem value="false">Sans réponse</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Active Filters & Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {activeFiltersCount > 0 && (
            <>
              <Badge variant="secondary" className="gap-1">
                <Filter className="h-3 w-3" />
                {activeFiltersCount} filtre{activeFiltersCount > 1 ? 's' : ''} actif{activeFiltersCount > 1 ? 's' : ''}
              </Badge>
              <Button variant="ghost" size="sm" onClick={onClearFilters}>
                <X className="h-4 w-4 mr-1" />
                Effacer les filtres
              </Button>
            </>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={onExport}>
          <Download className="h-4 w-4 mr-2" />
          Exporter CSV
        </Button>
      </div>
    </div>
  );
}