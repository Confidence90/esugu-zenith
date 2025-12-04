// src/components/admin/Vendors.tsx - VERSION AVEC DONNÉES RÉELLES
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Store, 
  Search, 
  Filter,
  CheckCircle,
  XCircle,
  Eye,
  TrendingUp,
  Package,
  DollarSign,
  Star,
  MoreHorizontal,
  RefreshCw,
  Loader2,
  AlertCircle,
  User,
  Mail,
  Phone,
  Calendar,
  Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import StatCard from "@/components/admin/StatCard";
import { vendorApi } from "@/services/vendorApi";
import type { Vendor, VendorStats } from "@/types/vendor";

const kycStatusColors = {
  approved: "bg-success-light text-success border-success",
  pending: "bg-warning-light text-warning border-warning",
  rejected: "bg-destructive-light text-destructive border-destructive",
};

const kycStatusLabels = {
  approved: "Approuvé",
  pending: "En attente",
  rejected: "Rejeté",
};

const accountTypeLabels = {
  individual: "Individuel",
  business: "Entreprise",
};

function getDefaultVendorStats(): VendorStats {
  return {
    total_vendors: 0,
    active_vendors: 0,
    pending_vendors: 0,
    total_revenue: 0,
    avg_rating: 0,
    new_vendors_today: 0,
    kyc_distribution: {
      pending: 0,
      approved: 0,
      rejected: 0,
    },
  };
}

export default function Vendors() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [kycFilter, setKycFilter] = useState<string>("all");
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'activate' | 'deactivate' | 'approve' | 'reject';
    title: string;
    description: string;
    confirmText: string;
  }>({
    open: false,
    type: 'activate',
    title: '',
    description: '',
    confirmText: 'Confirmer'
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const loadVendors = async () => {
    try {
      setLoading(true);
      
      const [vendorsData, statsData] = await Promise.all([
        vendorApi.getVendors({
          status: statusFilter !== 'all' ? statusFilter : undefined,
          kyc_status: kycFilter !== 'all' ? kycFilter : undefined,
          search: searchQuery || undefined,
        }).catch(err => {
          console.warn('❌ Erreur récupération vendeurs:', err);
          return { results: [], count: 0, page: 1, page_size: 50, total_pages: 0 };
        }),
        vendorApi.getVendorStats().catch(err => {
          console.warn('❌ Erreur récupération stats vendeurs:', err);
          return getDefaultVendorStats();
        })
      ]);
      
      console.log('✅ Données vendeurs reçues:', {
        count: vendorsData.count || 0,
        results: vendorsData.results?.length || 0,
      });
      
      setVendors(vendorsData.results || []);
      setStats(statsData);
      
    } catch (error) {
      console.error('❌ Erreur lors du chargement:', error);
      const errorMessage = error instanceof Error ? error.message : "Erreur inconnue";
      
      if (errorMessage.includes('Session') || errorMessage.includes('authentifié')) {
        toast({
          title: "Session expirée",
          description: "Veuillez vous reconnecter",
          variant: "destructive",
        });
        setTimeout(() => {
          localStorage.removeItem('access_token');
          localStorage.removeItem('admin_access_token');
          navigate('/admin/login');
        }, 2000);
      } else {
        toast({
          title: "Erreur",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, []);

  useEffect(() => {
    // Débounce pour la recherche
    const timer = setTimeout(() => {
      loadVendors();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, statusFilter, kycFilter]);

  const handleVendorAction = (type: 'activate' | 'deactivate' | 'approve' | 'reject', vendor: Vendor) => {
    setSelectedVendor(vendor);
    
    const actionConfigs = {
      'activate': {
        title: "Activer le vendeur",
        description: `Êtes-vous sûr de vouloir activer ${vendor.vendor_profile?.shop_name || vendor.email} ?`,
        confirmText: "Activer"
      },
      'deactivate': {
        title: "Désactiver le vendeur",
        description: `Êtes-vous sûr de vouloir désactiver ${vendor.vendor_profile?.shop_name || vendor.email} ?`,
        confirmText: "Désactiver"
      },
      'approve': {
        title: "Approuver le KYC",
        description: `Êtes-vous sûr de vouloir approuver le KYC de ${vendor.vendor_profile?.shop_name || vendor.email} ?`,
        confirmText: "Approuver"
      },
      'reject': {
        title: "Rejeter le KYC",
        description: `Êtes-vous sûr de vouloir rejeter le KYC de ${vendor.vendor_profile?.shop_name || vendor.email} ?`,
        confirmText: "Rejeter"
      }
    };

    setActionDialog({
      open: true,
      type,
      ...actionConfigs[type]
    });
  };

  const executeVendorAction = async () => {
    if (!selectedVendor) return;

    try {
      setIsProcessing(true);
      
      switch (actionDialog.type) {
        case 'activate':
          await vendorApi.updateVendorStatus(selectedVendor.id, { is_active: true });
          toast({
            title: "Succès",
            description: `Vendeur ${selectedVendor.vendor_profile?.shop_name || selectedVendor.email} activé`,
          });
          break;
          
        case 'deactivate':
          await vendorApi.updateVendorStatus(selectedVendor.id, { is_active: false });
          toast({
            title: "Succès",
            description: `Vendeur ${selectedVendor.vendor_profile?.shop_name || selectedVendor.email} désactivé`,
          });
          break;
          
        case 'approve':
          await vendorApi.approveVendorKYC(selectedVendor.id);
          toast({
            title: "Succès",
            description: `KYC de ${selectedVendor.vendor_profile?.shop_name || selectedVendor.email} approuvé`,
          });
          break;
          
        case 'reject':
          await vendorApi.rejectVendorKYC(selectedVendor.id);
          toast({
            title: "Succès",
            description: `KYC de ${selectedVendor.vendor_profile?.shop_name || selectedVendor.email} rejeté`,
          });
          break;
      }
      
      // Recharger les données
      await loadVendors();
      
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de l'action",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setActionDialog(prev => ({ ...prev, open: false }));
      setSelectedVendor(null);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return "N/A";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getVendorDisplayName = (vendor: Vendor): string => {
    if (vendor.vendor_profile?.shop_name) {
      return vendor.vendor_profile.shop_name;
    } else if (vendor.first_name && vendor.last_name) {
      return `${vendor.first_name} ${vendor.last_name}`;
    } else if (vendor.username) {
      return vendor.username;
    } else {
      return vendor.email.split('@')[0];
    }
  };

  const getVendorInitials = (vendor: Vendor): string => {
    const name = getVendorDisplayName(vendor);
    return name.charAt(0).toUpperCase();
  };

  const getKycStatus = (vendor: Vendor): string => {
    if (!vendor.vendor_profile) return 'pending';
    return vendor.vendor_profile.status || 'pending';
  };

  if (loading && vendors.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Chargement des vendeurs...</span>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 animate-in fade-in duration-500">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Gestion des vendeurs
          </h1>
          <p className="text-muted-foreground">
            Gérez les vendeurs et validez les demandes KYC
          </p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid gap-6 md:grid-cols-4">
            <StatCard
              title="Vendeurs actifs"
              value={stats.active_vendors.toString()}
              icon={Store}
              variant="success"
              subtitle={`Sur ${stats.total_vendors} total`}
            />
            <StatCard
              title="En attente KYC"
              value={stats.kyc_distribution.pending.toString()}
              icon={CheckCircle}
              variant="warning"
              subtitle="À valider"
            />
            <StatCard
              title="Revenus total"
              value={formatCurrency(stats.total_revenue)}
              icon={DollarSign}
              variant="primary"
              subtitle="30 derniers jours"
            />
            <StatCard
              title="Note moyenne"
              value={stats.avg_rating.toFixed(1)}
              icon={Star}
              variant="default"
              subtitle="Sur 5"
            />
          </div>
        )}

        {/* Vendors Table */}
        <Card className="shadow-md">
          <CardContent className="p-6">
            {/* Toolbar */}
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par boutique, propriétaire, email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">Actifs</SelectItem>
                  <SelectItem value="inactive">Inactifs</SelectItem>
                </SelectContent>
              </Select>

              <Select value={kycFilter} onValueChange={setKycFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Tous KYC" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous KYC</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                  <SelectItem value="approved">Approuvés</SelectItem>
                  <SelectItem value="rejected">Rejetés</SelectItem>
                </SelectContent>
              </Select>

              <Button 
                variant="outline" 
                size="icon"
                onClick={loadVendors}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>

              <Button 
                variant="outline" 
                size="icon"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setKycFilter("all");
                }}
                title="Réinitialiser les filtres"
              >
                <Filter className="h-4 w-4 rotate-90" />
              </Button>
            </div>

            {/* Affichage des compteurs */}
            <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
              <div className="px-3 py-1 bg-gray-100 rounded-full">
                Total: <strong>{vendors.length}</strong> vendeur(s)
              </div>
              {searchQuery && (
                <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
                  🔍 "{searchQuery}"
                </div>
              )}
              {statusFilter !== "all" && (
                <div className="px-3 py-1 bg-green-50 text-green-700 rounded-full">
                  {statusFilter === "active" ? "✅ Actifs" : "❌ Inactifs"}
                </div>
              )}
              {kycFilter !== "all" && (
                <div className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full">
                  KYC: {kycStatusLabels[kycFilter as keyof typeof kycStatusLabels]}
                </div>
              )}
            </div>

            {/* Table */}
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Boutique</TableHead>
                    <TableHead>Propriétaire</TableHead>
                    <TableHead>Performances</TableHead>
                    <TableHead>KYC</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {loading ? (
                          <div className="flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin mr-2" />
                            Chargement...
                          </div>
                        ) : (
                          <div className="py-8">
                            <div className="text-4xl mb-4">🏪</div>
                            <h3 className="text-lg font-semibold mb-2">Aucun vendeur trouvé</h3>
                            <p>Aucun vendeur ne correspond aux critères de recherche.</p>
                            <Button 
                              variant="outline" 
                              className="mt-4"
                              onClick={() => {
                                setSearchQuery("");
                                setStatusFilter("all");
                                setKycFilter("all");
                              }}
                            >
                              Réinitialiser les filtres
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ) : (
                    vendors.map((vendor) => {
                      const kycStatus = getKycStatus(vendor);
                      const displayName = getVendorDisplayName(vendor);
                      const initials = getVendorInitials(vendor);
                      
                      return (
                        <TableRow key={vendor.id} className="hover:bg-muted/50">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                                {initials}
                              </div>
                              <div>
                                <p className="font-medium">{displayName}</p>
                                <div className="flex items-center gap-1 mt-1">
                                  <Star className="w-3 h-3 fill-warning text-warning" />
                                  <span className="text-xs text-muted-foreground">
                                    {vendor.stats?.avg_rating?.toFixed(1) || "N/A"}
                                  </span>
                                </div>
                                {vendor.vendor_profile?.account_type && (
                                  <Badge variant="outline" className="mt-1 text-xs">
                                    {accountTypeLabels[vendor.vendor_profile.account_type as keyof typeof accountTypeLabels]}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">
                                {vendor.first_name} {vendor.last_name}
                              </p>
                              <div className="space-y-1 mt-1">
                                <div className="flex items-center gap-2">
                                  <Mail className="h-3 w-3 text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">{vendor.email}</p>
                                </div>
                                {vendor.phone && (
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-3 w-3 text-muted-foreground" />
                                    <p className="text-sm text-muted-foreground">{vendor.phone}</p>
                                  </div>
                                )}
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-3 w-3 text-muted-foreground" />
                                  <p className="text-xs text-muted-foreground">
                                    Inscrit le {formatDate(vendor.created_at)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <DollarSign className="w-3 h-3 text-success" />
                                <span className="text-sm font-semibold text-success">
                                  {formatCurrency(vendor.stats?.total_revenue || 0)}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Package className="w-3 h-3 text-muted-foreground" />
                                <span className="text-sm text-muted-foreground">
                                  {vendor.stats?.total_products || 0} produits
                                  {vendor.stats?.active_products && vendor.stats.active_products > 0 && (
                                    <span className="text-success ml-1">
                                      ({vendor.stats.active_products} actifs)
                                    </span>
                                  )}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <TrendingUp className="w-3 h-3 text-muted-foreground" />
                                <span className="text-sm text-muted-foreground">
                                  {vendor.stats?.total_sales || 0} ventes
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant="outline"
                              className={kycStatusColors[kycStatus as keyof typeof kycStatusColors] || "bg-gray-100 text-gray-700 border-gray-300"}
                            >
                              {kycStatusLabels[kycStatus as keyof typeof kycStatusLabels] || kycStatus}
                            </Badge>
                            {vendor.is_seller_pending && (
                              <p className="text-xs text-warning mt-1">⚠️ En attente d'activation</p>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={vendor.is_active ? "default" : "secondary"}
                              className={vendor.is_active
                                ? "bg-success-light text-success hover:bg-success-light border-success"
                                : "bg-muted text-muted-foreground hover:bg-muted"
                              }
                            >
                              {vendor.is_active ? "Actif" : "Inactif"}
                            </Badge>
                            {!vendor.is_verified && (
                              <p className="text-xs text-warning mt-1">⚠️ Email non vérifié</p>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuLabel>Actions pour {displayName}</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                
                                <DropdownMenuItem 
                                  onClick={() => navigate(`/admin/vendors/${vendor.id}`)}
                                >
                                  <Eye className="h-4 w-4 mr-2" />
                                  Voir les détails
                                </DropdownMenuItem>
                                
                                <DropdownMenuSeparator />
                                
                                {!vendor.is_active ? (
                                  <DropdownMenuItem 
                                    onClick={() => handleVendorAction('activate', vendor)}
                                    className="text-success"
                                  >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Activer le vendeur
                                  </DropdownMenuItem>
                                ) : (
                                  <DropdownMenuItem 
                                    onClick={() => handleVendorAction('deactivate', vendor)}
                                    className="text-destructive"
                                  >
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Désactiver le vendeur
                                  </DropdownMenuItem>
                                )}
                                
                                {kycStatus === 'pending' && vendor.vendor_profile && (
                                  <>
                                    <DropdownMenuItem 
                                      onClick={() => handleVendorAction('approve', vendor)}
                                      className="text-success"
                                    >
                                      <Shield className="h-4 w-4 mr-2" />
                                      Approuver KYC
                                    </DropdownMenuItem>
                                    
                                    <DropdownMenuItem 
                                      onClick={() => handleVendorAction('reject', vendor)}
                                      className="text-destructive"
                                    >
                                      <XCircle className="h-4 w-4 mr-2" />
                                      Rejeter KYC
                                    </DropdownMenuItem>
                                  </>
                                )}
                                
                                <DropdownMenuSeparator />
                                
                                <DropdownMenuItem 
                                  onClick={() => navigate(`/admin/vendors/${vendor.id}/products`)}
                                >
                                  <Package className="h-4 w-4 mr-2" />
                                  Voir les produits
                                </DropdownMenuItem>
                                
                                <DropdownMenuItem 
                                  onClick={() => navigate(`/admin/vendors/${vendor.id}/orders`)}
                                >
                                  <TrendingUp className="h-4 w-4 mr-2" />
                                  Voir les commandes
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
            
            {/* Pagination */}
            {vendors.length > 0 && (
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Affichage de {vendors.length} vendeur(s)
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled>
                    Précédent
                  </Button>
                  <div className="text-sm">Page 1</div>
                  <Button variant="outline" size="sm" disabled>
                    Suivant
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dialog de confirmation pour les actions */}
      <AlertDialog open={actionDialog.open} onOpenChange={(open) => setActionDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{actionDialog.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {actionDialog.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>Annuler</AlertDialogCancel>
            <AlertDialogAction 
              onClick={executeVendorAction}
              disabled={isProcessing}
              className={
                actionDialog.type === 'deactivate' || actionDialog.type === 'reject'
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-blue-600 hover:bg-blue-700'
              }
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Traitement...
                </>
              ) : (
                actionDialog.confirmText
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}