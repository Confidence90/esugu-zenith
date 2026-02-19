// src/components/admin/Vendors.tsx
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Download,
  RefreshCw,
  UserCheck,
  UserX,
  AlertCircle,
  Loader2,
  Mail,
  Phone,
  Store,
  Calendar,
  FileText,
  Users,
  TrendingUp,
  Shield
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { usersApi } from "@/services/usersApi";
import { vendorApi } from "@/services/vendorApi";
import type { User } from "@/types/users";
import type { Vendor, VendorsResponse } from "@/types/vendor";

export default function Vendors() {
  const { toast } = useToast();
  
  // État pour les vendeurs
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  
  // États pour la pagination et le filtrage
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [kycFilter, setKycFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  // États pour les modals et actions
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [viewVendorModal, setViewVendorModal] = useState(false);
  const [approveModal, setApproveModal] = useState(false);
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [processingAction, setProcessingAction] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [kycDetails, setKycDetails] = useState<any | null>(null);
  const [loadingKyc, setLoadingKyc] = useState(false);


  // Charger les vendeurs
  useEffect(() => {
    loadVendors();
    loadStats();
  }, [page, pageSize, statusFilter, kycFilter, refreshKey]);

  const loadVendors = async () => {
    try {
      setLoading(true);
      
      const params: any = {
        page,
        page_size: pageSize,
      };
      
      if (statusFilter !== "all") {
        params.status = statusFilter;
      }
      
      if (kycFilter !== "all") {
        params.kyc_status = kycFilter;
      }
      
      if (searchTerm) {
        params.search = searchTerm;
      }
      
      const response: VendorsResponse = await usersApi.getVendors(params);
      
      setVendors(response.results || []);
      setTotalPages(response.total_pages || 1);
      setTotalCount(response.count || 0);
      
    } catch (error) {
      console.error("❌ Erreur:", error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors du chargement",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await usersApi.getVendorsStats();
      setStats(statsData);
    } catch (error) {
      console.error("❌ Erreur stats:", error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadVendors();
  };

const handleViewVendor = async (vendor: Vendor) => {
  try {
    setSelectedVendor(vendor);
    setViewVendorModal(true);
    setLoadingKyc(true);

    const response = await vendorApi.getVendorKYCDetails(vendor.id);

    // Extraire le premier enregistrement KYC
    const record = response.kyc_records?.[0] || null;

    if (record) {
      const kyc = {
        ...record,
        documents: {
          id_front: record.id_front_image,
          id_back: record.id_back_image,
          selfie_with_id: record.selfie_with_id,
          proof_of_address: record.proof_of_address,
          business_registration: record.business_registration,
        }
      };
      console.log("✅ KYC DETAILS COMPLETS:", JSON.stringify(kyc, null, 2));
      setKycDetails(kyc);
    } else {
      setKycDetails(null);
    }

  } catch (error) {
    console.error("❌ Erreur KYC:", error);
    toast({
      title: "Erreur",
      description: "Impossible de charger les documents KYC",
      variant: "destructive",
    });
  } finally {
    setLoadingKyc(false);
  }
};



  const handleApprove = async () => {
    if (!selectedVendor) return;
    
    try {
      setProcessingAction(true);
      await usersApi.approveVendorKyc(selectedVendor.id);
      
      toast({
        title: "Succès",
        description: "KYC approuvé avec succès",
      });
      
      setApproveModal(false);
      setRefreshKey(prev => prev + 1); // Forcer le rechargement
      
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de l'approbation",
        variant: "destructive",
      });
    } finally {
      setProcessingAction(false);
    }
  };

  const handleReject = async () => {
    if (!selectedVendor) return;
    
    try {
      setProcessingAction(true);
      await usersApi.rejectVendorKyc(selectedVendor.id, rejectReason);
      
      toast({
        title: "Succès",
        description: "KYC rejeté avec succès",
      });
      
      setRejectModal(false);
      setRejectReason("");
      setRefreshKey(prev => prev + 1); // Forcer le rechargement
      
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors du rejet",
        variant: "destructive",
      });
    } finally {
      setProcessingAction(false);
    }
  };

  const handleToggleActive = async (vendor: Vendor, isActive: boolean) => {
    try {
      await usersApi.updateVendorStatus(vendor.id, { 
        is_active: isActive 
      });
      
      toast({
        title: "Succès",
        description: `Vendeur ${isActive ? 'activé' : 'désactivé'} avec succès`,
      });
      
      setRefreshKey(prev => prev + 1); // Forcer le rechargement
      
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de la modification",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (vendor: Vendor) => {
    const kycStatus = vendor.vendor_profile?.verification_status || 'pending';
    
    switch (kycStatus) {
      case 'verified':
        return (
          <Badge variant="default" className="bg-green-500 text-white">
            <CheckCircle className="h-3 w-3 mr-1" />
            Vérifié
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Rejeté
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            En attente
          </Badge>
        );
    }
  };

  const getAccountStatusBadge = (vendor: Vendor) => {
    if (!vendor.is_active) {
      return (
        <Badge variant="outline" className="border-red-200 text-red-600">
          <UserX className="h-3 w-3 mr-1" />
          Inactif
        </Badge>
      );
    }
    
    if (vendor.is_seller_pending) {
      return (
        <Badge variant="outline" className="border-yellow-200 text-yellow-600">
          <AlertCircle className="h-3 w-3 mr-1" />
          En attente
        </Badge>
      );
    }
    
    return (
      <Badge variant="outline" className="border-green-200 text-green-600">
        <UserCheck className="h-3 w-3 mr-1" />
        Actif
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Statistiques
  if (loading && vendors.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid gap-6 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header avec recherche */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des vendeurs</h1>
          <p className="text-muted-foreground">
            Gérez les vendeurs et leurs vérifications KYC
          </p>
        </div>
        
        <Button 
          onClick={() => setRefreshKey(prev => prev + 1)} 
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Actualiser
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total vendeurs</p>
                <p className="text-2xl font-bold">{stats?.total_vendors || 0}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">KYC en attente</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {stats?.kyc_distribution?.pending || 0}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">KYC approuvés</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats?.kyc_distribution?.approved || 0}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Nouveaux aujourd'hui</p>
                <p className="text-2xl font-bold">{stats?.new_vendors_today || 0}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un vendeur..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </form>
            
            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Statut compte" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">Actifs</SelectItem>
                  <SelectItem value="inactive">Inactifs</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={kycFilter} onValueChange={setKycFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Statut KYC" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les KYC</SelectItem>
                  <SelectItem value="pending">KYC en attente</SelectItem>
                  <SelectItem value="verified">KYC vérifiés</SelectItem>
                  <SelectItem value="rejected">KYC rejetés</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tableau des vendeurs */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des vendeurs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendeur</TableHead>
                  <TableHead>Boutique</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Inscription</TableHead>
                  <TableHead>Statut KYC</TableHead>
                  <TableHead>Statut compte</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && vendors.length === 0 ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-32" /></TableCell>
                    </TableRow>
                  ))
                ) : vendors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="flex flex-col items-center">
                        <Users className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
                        <p className="text-muted-foreground">Aucun vendeur trouvé</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  vendors.map((vendor) => (
                    <TableRow key={vendor.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {vendor.first_name} {vendor.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {vendor.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Store className="h-3 w-3 text-muted-foreground" />
                          <span>{vendor.vendor_profile?.shop_name || "Sans boutique"}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm">{vendor.email}</span>
                          </div>
                          {vendor.phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm">{vendor.phone}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span>{formatDate(vendor.created_at)}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(vendor)}</TableCell>
                      <TableCell>{getAccountStatusBadge(vendor)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                              <span className="sr-only">Actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleViewVendor(vendor)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Voir détails
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            
                            {/* Actions selon le statut KYC */}
                            {vendor.vendor_profile?.verification_status === 'pending' && (
                              <>
                                <DropdownMenuItem onClick={() => {
                                  setSelectedVendor(vendor);
                                  setApproveModal(true);
                                }}>
                                  <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                                  Approuver KYC
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => {
                                  setSelectedVendor(vendor);
                                  setRejectModal(true);
                                }}>
                                  <XCircle className="h-4 w-4 mr-2 text-red-600" />
                                  Rejeter KYC
                                </DropdownMenuItem>
                              </>
                            )}
                            
                            {/* Actions sur le compte */}
                            {vendor.is_active ? (
                              <DropdownMenuItem onClick={() => handleToggleActive(vendor, false)}>
                                <UserX className="h-4 w-4 mr-2 text-amber-600" />
                                Désactiver le compte
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => handleToggleActive(vendor, true)}>
                                <UserCheck className="h-4 w-4 mr-2 text-green-600" />
                                Activer le compte
                              </DropdownMenuItem>
                            )}
                            
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Mail className="h-4 w-4 mr-2" />
                              Contacter
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination */}
          {vendors.length > 0 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-muted-foreground">
                Affichage de {(page - 1) * pageSize + 1} à {Math.min(page * pageSize, totalCount)} sur {totalCount} vendeurs
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(prev => Math.max(1, prev - 1))}
                  disabled={page === 1}
                >
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={page === totalPages}
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal d'approbation */}
      <Dialog open={approveModal} onOpenChange={setApproveModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approuver le KYC</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir approuver le KYC de ce vendeur ?
            </DialogDescription>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-md">
                <div className="font-medium">{selectedVendor.first_name} {selectedVendor.last_name}</div>
                <div className="text-sm text-muted-foreground">{selectedVendor.email}</div>
                <div className="text-sm mt-2">
                  Boutique : {selectedVendor.vendor_profile?.shop_name || "Non spécifiée"}
                </div>
              </div>
              
              <div className="text-sm">
                <p>✅ Le vendeur pourra créer des annonces</p>
                <p>✅ Le compte sera activé automatiquement</p>
                <p>✅ Un email de confirmation sera envoyé</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveModal(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleApprove} 
              disabled={processingAction}
              className="gap-2"
            >
              {processingAction ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              Confirmer l'approbation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de rejet */}
      <Dialog open={rejectModal} onOpenChange={setRejectModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeter le KYC</DialogTitle>
            <DialogDescription>
              Indiquez la raison du rejet du KYC
            </DialogDescription>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-md">
                <div className="font-medium">{selectedVendor.first_name} {selectedVendor.last_name}</div>
                <div className="text-sm text-muted-foreground">{selectedVendor.email}</div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="rejectReason">Raison du rejet *</Label>
                <Textarea
                  id="rejectReason"
                  placeholder="Ex: Document d'identité illisible, adresse non valide, etc."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={3}
                />
                <p className="text-sm text-muted-foreground">
                  Cette raison sera communiquée au vendeur par email.
                </p>
              </div>
              
              <div className="text-sm text-amber-600">
                <p>⚠️ Le vendeur ne pourra pas créer d'annonces</p>
                <p>⚠️ Il devra soumettre à nouveau ses documents</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModal(false)}>
              Annuler
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject} 
              disabled={!rejectReason || processingAction}
              className="gap-2"
            >
              {processingAction ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              Confirmer le rejet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de visualisation */}
      <Dialog open={viewVendorModal} onOpenChange={setViewVendorModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedVendor && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Store className="h-5 w-5" />
                  {selectedVendor.vendor_profile?.shop_name}
                </DialogTitle>
                <DialogDescription>
                  Détails du vendeur et documents KYC
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="info">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="info">Informations</TabsTrigger>
                  <TabsTrigger value="kyc">Documents KYC</TabsTrigger>
                  <TabsTrigger value="stats">Statistiques</TabsTrigger>
                  <TabsTrigger value="history">Historique</TabsTrigger>
                </TabsList>
                
                <TabsContent value="info" className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Identité</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div>
                          <p className="text-sm text-muted-foreground">Nom complet</p>
                          <p>{selectedVendor.first_name} {selectedVendor.last_name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Email</p>
                          <p>{selectedVendor.email}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Téléphone</p>
                          <p>{selectedVendor.phone || "Non renseigné"}</p>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Boutique</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div>
                          <p className="text-sm text-muted-foreground">Nom de la boutique</p>
                          <p>{selectedVendor.vendor_profile?.shop_name || "Non spécifié"}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Contact boutique</p>
                          <p>{selectedVendor.vendor_profile?.contact_email || selectedVendor.email}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Type de compte</p>
                          <p>{selectedVendor.vendor_profile?.account_type === 'individual' ? 'Individuel' : 'Entreprise'}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Statuts</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-2">Statut compte</p>
                          {getAccountStatusBadge(selectedVendor)}
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-2">Statut KYC</p>
                          {getStatusBadge(selectedVendor)}
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-2">Inscription</p>
                          <p>{formatDate(selectedVendor.created_at)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="kyc">
  <Card>
    <CardHeader>
      <CardTitle className="text-sm flex items-center gap-2">
        <Shield className="h-4 w-4" />
        Documents KYC
      </CardTitle>
    </CardHeader>

    <CardContent className="space-y-6">
      {loadingKyc ? (
        <div className="space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : !kycDetails ? (
        <div className="text-center py-8">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">Aucun document KYC soumis</p>
          <p className="text-sm text-muted-foreground mt-2">
            Le vendeur n'a pas encore soumis ses documents.
          </p>
        </div>
      ) : (
        <>
          {/* Statut */}
          <div className="flex items-center justify-between p-3 rounded-md bg-muted">
            <div className="flex items-center gap-2">
              {kycDetails.status === "approved" && <CheckCircle className="h-5 w-5 text-green-600" />}
              {kycDetails.status === "pending" && <AlertCircle className="h-5 w-5 text-yellow-600" />}
              {kycDetails.status === "rejected" && <XCircle className="h-5 w-5 text-red-600" />}
              <span className="font-medium capitalize">
                {kycDetails.status === "approved" ? "Approuvé" : 
                 kycDetails.status === "rejected" ? "Rejeté" : "En attente"}
              </span>
            </div>
            <Badge variant={
              kycDetails.status === "approved" ? "default" :
              kycDetails.status === "rejected" ? "destructive" : "secondary"
            }>
              {kycDetails.status === "approved" ? "✅ Validé" :
               kycDetails.status === "rejected" ? "❌ Rejeté" : "⏳ En attente"}
            </Badge>
          </div>

          {/* Infos identité */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Informations d'identité</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">Nom vendeur</p>
                <p>{kycDetails.vendor_name || "Non spécifié"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p>{kycDetails.vendor_email}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Boutique</p>
                <p>{kycDetails.shop_name || "Non spécifié"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Type de pièce</p>
                <p>{kycDetails.id_type || "Non spécifié"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Numéro de pièce</p>
                <p>{kycDetails.id_number || "Non spécifié"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Soumis le</p>
                <p>{kycDetails.submitted_at ? formatDate(kycDetails.submitted_at) : "Non soumis"}</p>
              </div>
              {kycDetails.confidence_score > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground">Score KYC</p>
                  <p className="font-medium">{kycDetails.confidence_score}%</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Documents fournis</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              
              {kycDetails.id_front_image && (
                <div>
                  <p className="text-sm font-medium mb-2">Carte d'identité (Recto)</p>
                  <a 
                    href={`http://localhost:8000${kycDetails.id_front_image}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <img
                      src={`http://localhost:8000${kycDetails.id_front_image}`}
                      alt="ID Front"
                      className="rounded-lg border max-h-64 object-contain hover:opacity-90 transition"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.onerror = null;
                        target.src = 'https://placehold.co/400x300?text=Image+non+disponible';
                      }}
                    />
                  </a>
                </div>
              )}

              {kycDetails.id_back_image && (
                <div>
                  <p className="text-sm font-medium mb-2">Carte d'identité (Verso)</p>
                  <a 
                    href={`http://localhost:8000${kycDetails.id_back_image}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <img
                      src={`http://localhost:8000${kycDetails.id_back_image}`}
                      alt="ID Back"
                      className="rounded-lg border max-h-64 object-contain hover:opacity-90 transition"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.onerror = null;
                        target.src = 'https://placehold.co/400x300?text=Image+non+disponible';
                      }}
                    />
                  </a>
                </div>
              )}

              {kycDetails.selfie_with_id && (
                <div>
                  <p className="text-sm font-medium mb-2">Selfie avec pièce</p>
                  <a 
                    href={`http://localhost:8000${kycDetails.selfie_with_id}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <img
                      src={`http://localhost:8000${kycDetails.selfie_with_id}`}
                      alt="Selfie ID"
                      className="rounded-lg border max-h-64 object-contain hover:opacity-90 transition"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.onerror = null;
                        target.src = 'https://placehold.co/400x300?text=Image+non+disponible';
                      }}
                    />
                  </a>
                </div>
              )}

              {kycDetails.proof_of_address && (
                <div>
                  <p className="text-sm font-medium mb-2">Justificatif de domicile</p>
                  <a 
                    href={`http://localhost:8000${kycDetails.proof_of_address}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <img
                      src={`http://localhost:8000${kycDetails.proof_of_address}`}
                      alt="Proof Address"
                      className="rounded-lg border max-h-64 object-contain hover:opacity-90 transition"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.onerror = null;
                        target.src = 'https://placehold.co/400x300?text=Image+non+disponible';
                      }}
                    />
                  </a>
                </div>
              )}

              {kycDetails.business_registration && (
                <div>
                  <p className="text-sm font-medium mb-2">Registre de commerce</p>
                  <a 
                    href={`http://localhost:8000${kycDetails.business_registration}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <img
                      src={`http://localhost:8000${kycDetails.business_registration}`}
                      alt="Business Registration"
                      className="rounded-lg border max-h-64 object-contain hover:opacity-90 transition"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.onerror = null;
                        target.src = 'https://placehold.co/400x300?text=Image+non+disponible';
                      }}
                    />
                  </a>
                </div>
              )}

              {/* Message si aucun document */}
              {!kycDetails.id_front_image && 
               !kycDetails.id_back_image && 
               !kycDetails.selfie_with_id && 
               !kycDetails.proof_of_address && 
               !kycDetails.business_registration && (
                <div className="col-span-2 text-center py-8">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">Aucun document soumis</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Rejet */}
          {kycDetails.status === "rejected" && kycDetails.rejection_reason && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="text-sm text-red-700">Raison du rejet</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-red-700">{kycDetails.rejection_reason}</p>
              </CardContent>
            </Card>
          )}

          {/* Actions admin */}
          {kycDetails.status === "pending" && (
            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => {
                  setViewVendorModal(false);
                  setApproveModal(true);
                }}
                className="flex-1 gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                Approuver
              </Button>

              <Button
                variant="destructive"
                onClick={() => {
                  setViewVendorModal(false);
                  setRejectModal(true);
                }}
                className="flex-1 gap-2"
              >
                <XCircle className="h-4 w-4" />
                Rejeter
              </Button>
            </div>
          )}
        </>
      )}
    </CardContent>
  </Card>
</TabsContent>

                
                <TabsContent value="stats">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Statistiques du vendeur</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="text-center p-4 border rounded-md">
                          <p className="text-2xl font-bold">
                            {selectedVendor.stats?.total_products || 0}
                          </p>
                          <p className="text-sm text-muted-foreground">Produits</p>
                        </div>
                        <div className="text-center p-4 border rounded-md">
                          <p className="text-2xl font-bold">
                            {selectedVendor.stats?.total_sales || 0}
                          </p>
                          <p className="text-sm text-muted-foreground">Ventes</p>
                        </div>
                        <div className="text-center p-4 border rounded-md">
                          <p className="text-2xl font-bold">
                            {(selectedVendor.stats?.avg_rating || 0).toFixed(1)}
                          </p>
                          <p className="text-sm text-muted-foreground">Note moyenne</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
              
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => setViewVendorModal(false)}
                >
                  Fermer
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}