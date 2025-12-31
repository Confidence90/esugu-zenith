import { useState } from 'react';
import { Search, Filter, Calendar, X, Download } from 'lucide-react';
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
import { statusLabels } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

interface OrderFiltersProps {
  onFilterChange: (filters: FilterState) => void;
  onExport: () => void;
}

export interface FilterState {
  search: string;
  status: string;
  location: string;
  dateFrom: string;
  dateTo: string;
}

const locations = ['Bamako', 'Kayes', 'Koulikoro', 'Sikasso', 'Ségou', 'Mopti', 'Tombouctou', 'Gao', 'Kidal'];

export function OrderFilters({ onFilterChange, onExport }: OrderFiltersProps) {
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: '',
    location: '',
    dateFrom: '',
    dateTo: ''
  });

  const [showAdvanced, setShowAdvanced] = useState(false);

  const updateFilter = (key: keyof FilterState, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters: FilterState = {
      search: '',
      status: '',
      location: '',
      dateFrom: '',
      dateTo: ''
    };
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  const activeFiltersCount = Object.values(filters).filter(v => v !== '').length;

  return (
    <div className="space-y-4">
      {/* Main filters row */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[280px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par n° de commande, client..."
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="pl-10 bg-card border-border"
          />
        </div>

        {/* Status filter */}
        <Select value={filters.status} onValueChange={(v) => updateFilter('status', v)}>
          <SelectTrigger className="w-[180px] bg-card border-border">
            <SelectValue placeholder="Tous les statuts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            {Object.entries(statusLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Country filter */}
        <Select value={filters.location} onValueChange={(v) => updateFilter('location', v)}>
          <SelectTrigger className="w-[160px] bg-card border-border">
            <SelectValue placeholder="Tous les régions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les régions</SelectItem>
            {locations.map((location) => (
              <SelectItem key={location} value={location}>{location}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Advanced filters toggle */}
        <Button 
          variant="outline" 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={cn(
            'gap-2',
            showAdvanced && 'bg-primary/10 border-primary/30'
          )}
        >
          <Filter className="h-4 w-4" />
          Filtres avancés
          {activeFiltersCount > 0 && (
            <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>

        {/* Export button */}
        <Button onClick={onExport} className="gap-2">
          <Download className="h-4 w-4" />
          Exporter CSV
        </Button>
      </div>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="flex flex-wrap items-center gap-4 p-4 rounded-lg bg-muted/30 border border-border animate-fade-in">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Du</span>
            <Input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => updateFilter('dateFrom', e.target.value)}
              className="w-[160px] bg-card border-border"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Au</span>
            <Input
              type="date"
              value={filters.dateTo}
              onChange={(e) => updateFilter('dateTo', e.target.value)}
              className="w-[160px] bg-card border-border"
            />
          </div>

          {activeFiltersCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearFilters}
              className="text-muted-foreground hover:text-foreground gap-1"
            >
              <X className="h-4 w-4" />
              Réinitialiser
            </Button>
          )}
        </div>
      )}

      {/* Active filters badges */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.search && (
            <Badge variant="secondary" className="gap-1">
              Recherche: "{filters.search}"
              <button onClick={() => updateFilter('search', '')}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {filters.status && filters.status !== 'all' && (
            <Badge variant="secondary" className="gap-1">
              Statut: {statusLabels[filters.status]}
              <button onClick={() => updateFilter('status', '')}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {filters.location && filters.location !== 'all' && (
            <Badge variant="secondary" className="gap-1">
              régions: {filters.location}
              <button onClick={() => updateFilter('location', '')}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
