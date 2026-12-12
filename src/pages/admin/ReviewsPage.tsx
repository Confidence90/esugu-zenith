import { useState, useMemo, useEffect } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { ReviewStatsCards } from '@/components/admin/ReviewStatsCards';
import { ReviewFilters } from '@/components/admin/ReviewFilters';
import { ReviewsTable } from '@/components/admin/ReviewsTable';
import { ReviewDetailModal } from '@/components/admin/ReviewDetailModal';
import { RatingDistributionChart } from '@/components/admin/RatingDistributionChart';
import { TopSellersRating } from '@/components/admin/TopSellersRating';
import { ReviewsByTypeChart } from '@/components/admin/ReviewsByTypeChart';
import { useHighPriorityAlerts } from '@/hooks/useHighPriorityAlerts';
import { Review, ReviewFilterType, ModerationAction } from '@/types/reviews';
import { useToast } from '@/hooks/use-toast';
import { useAdminReviews } from '@/hooks/useAdminReviews';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function ReviewsPage() {
  const { toast } = useToast();
  const {
    dashboard,
    reviews,
    pagination,
    loading,
    error,
    fetchDashboard,
    fetchReviews,
    moderateReview,
    exportReviews,
    refreshAll,
    goToPage
  } = useAdminReviews();

  const [selectedReviews, setSelectedReviews] = useState<number[]>([]);
  const [detailReview, setDetailReview] = useState<Review | null>(null);
  const alertCount = useHighPriorityAlerts();
  
  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<ReviewFilterType>('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [verifiedFilter, setVerifiedFilter] = useState('all');
  const [hasReplyFilter, setHasReplyFilter] = useState('all');

  // Charger les données au montage
  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchDashboard(),
          fetchReviews({
            page: 1,
            type: typeFilter !== 'all' ? typeFilter : undefined,
            rating: ratingFilter !== 'all' ? ratingFilter : undefined,
            verified: verifiedFilter !== 'all' ? verifiedFilter : undefined,
            has_reply: hasReplyFilter !== 'all' ? hasReplyFilter : undefined,
            search: search || undefined
          })
        ]);
      } catch (err) {
        console.error('Erreur lors du chargement initial:', err);
      }
    };
    
    loadData();
  }, []); // Chargement initial seulement

  // Appliquer les filtres
  useEffect(() => {
    const applyFilters = async () => {
      try {
        await fetchReviews({
          page: 1,
          type: typeFilter !== 'all' ? typeFilter : undefined,
          rating: ratingFilter !== 'all' ? ratingFilter : undefined,
          verified: verifiedFilter !== 'all' ? verifiedFilter : undefined,
          has_reply: hasReplyFilter !== 'all' ? hasReplyFilter : undefined,
          search: search || undefined
        });
        setSelectedReviews([]); // Réinitialiser la sélection
      } catch (err) {
        console.error('Erreur lors de l\'application des filtres:', err);
      }
    };

    // Délai pour éviter trop de requêtes pendant la saisie
    const timeoutId = setTimeout(applyFilters, 300);
    return () => clearTimeout(timeoutId);
  }, [search, typeFilter, ratingFilter, verifiedFilter, hasReplyFilter]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (search) count++;
    if (typeFilter !== 'all') count++;
    if (ratingFilter !== 'all') count++;
    if (verifiedFilter !== 'all') count++;
    if (hasReplyFilter !== 'all') count++;
    return count;
  }, [search, typeFilter, ratingFilter, verifiedFilter, hasReplyFilter]);

  const handleSelectReview = (id: number) => {
    setSelectedReviews(prev => 
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedReviews.length === reviews.length) {
      setSelectedReviews([]);
    } else {
      setSelectedReviews(reviews.map(r => r.id));
    }
  };

  const handleModerate = async (id: number, action: ModerationAction, reason?: string) => {
    try {
      await moderateReview(id, action, reason);
      
      const actionLabels = {
        delete: 'supprimé',
        hide: 'masqué',
        unhide: 'restauré'
      };

      toast({
        title: 'Avis modéré',
        description: `L'avis a été ${actionLabels[action]} avec succès.`
      });

      // Rafraîchir les données
      await refreshAll();
    } catch (err) {
      toast({
        title: 'Erreur',
        description: 'Impossible de modérer cet avis.',
        variant: 'destructive'
      });
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setRatingFilter('all');
    setVerifiedFilter('all');
    setHasReplyFilter('all');
  };

  const handleExport = async () => {
    try {
      const params = {
        type: typeFilter !== 'all' ? typeFilter : '',
        rating: ratingFilter !== 'all' ? ratingFilter : '',
        verified: verifiedFilter !== 'all' ? verifiedFilter : '',
        has_reply: hasReplyFilter !== 'all' ? hasReplyFilter : '',
        search: search || ''
      };

      await exportReviews(params);
      
      toast({
        title: 'Export réussi',
        description: `${reviews.length} avis exportés.`
      });
    } catch (err) {
      toast({
        title: 'Erreur',
        description: 'Impossible d\'exporter les avis.',
        variant: 'destructive'
      });
    }
  };

  // Composants de chargement
  const LoadingStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {[...Array(6)].map((_, i) => (
        <Skeleton key={i} className="h-[88px] rounded-lg" />
      ))}
    </div>
  );

  const LoadingCharts = () => (
    <div className="grid lg:grid-cols-3 gap-6">
      {[...Array(3)].map((_, i) => (
        <Skeleton key={i} className="h-[300px] rounded-lg" />
      ))}
    </div>
  );

  const LoadingTable = () => (
    <div className="space-y-3">
      <Skeleton className="h-12 w-full" />
      {[...Array(5)].map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen">
      <AdminHeader 
        title="Gestion des avis" 
        subtitle="Modérez et analysez les avis de la plateforme"
        alertCount={alertCount}
      />

      <div className="p-6 space-y-6">
        {/* Affichage des erreurs */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}
              <Button
                variant="outline"
                size="sm"
                className="ml-4"
                onClick={() => refreshAll()}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Réessayer
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Stats */}
        {loading && !dashboard ? (
          <LoadingStats />
        ) : dashboard ? (
          <ReviewStatsCards stats={dashboard.global_stats} />
        ) : null}

        {/* Charts Row */}
        {loading && !dashboard ? (
          <LoadingCharts />
        ) : dashboard ? (
          <div className="grid lg:grid-cols-3 gap-6">
            <RatingDistributionChart distribution={dashboard.rating_distribution} />
            <ReviewsByTypeChart data={dashboard.by_type} />
            <TopSellersRating sellers={dashboard.top_sellers} />
          </div>
        ) : null}

        {/* Filters */}
        <ReviewFilters
          search={search}
          onSearchChange={setSearch}
          type={typeFilter}
          onTypeChange={setTypeFilter}
          rating={ratingFilter}
          onRatingChange={setRatingFilter}
          verified={verifiedFilter}
          onVerifiedChange={setVerifiedFilter}
          hasReply={hasReplyFilter}
          onHasReplyChange={setHasReplyFilter}
          onClearFilters={handleClearFilters}
          onExport={handleExport}
          activeFiltersCount={activeFiltersCount}
        />

        {/* Table */}
        {loading ? (
          <LoadingTable />
        ) : reviews.length > 0 ? (
          <>
            <ReviewsTable
              reviews={reviews}
              selectedReviews={selectedReviews}
              onSelectReview={handleSelectReview}
              onSelectAll={handleSelectAll}
              onModerate={handleModerate}
              onViewDetails={setDetailReview}
            />
            
            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Affichage de {reviews.length} avis sur {pagination.total}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(pagination.page - 1)}
                    disabled={!pagination.has_previous}
                  >
                    Précédent
                  </Button>
                  <span className="px-3 py-2 text-sm">
                    Page {pagination.page} sur {pagination.total_pages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(pagination.page + 1)}
                    disabled={!pagination.has_next}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 border rounded-lg bg-muted/50">
            <h3 className="text-lg font-medium">Aucun avis trouvé</h3>
            <p className="text-muted-foreground mt-1">
              {activeFiltersCount > 0 
                ? "Essayez de modifier vos filtres de recherche"
                : "Aucun avis n'a été publié pour le moment"}
            </p>
          </div>
        )}

        {/* Detail Modal */}
        <ReviewDetailModal
          review={detailReview}
          open={!!detailReview}
          onOpenChange={(open) => !open && setDetailReview(null)}
        />
      </div>
    </div>
  );
}