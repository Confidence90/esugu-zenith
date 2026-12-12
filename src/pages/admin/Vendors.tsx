// src/components/admin/Vendors.tsx
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, CheckCircle, XCircle, RefreshCw, UserCheck, UserX, AlertCircle, Users, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { usersApi } from "@/services/usersApi";
import { vendorApi } from "@/services/vendorApi";
import type { Vendor, VendorsResponse } from "@/types/vendor";

import VendorsTableCard from '@/components/admin/vendors/VendorsTableCard';
import ApproveVendorDialog from '@/components/admin/vendors/ApproveVendorDialog';
import RejectVendorDialog from '@/components/admin/vendors/RejectVendorDialog';
import VendorDetailsDialog from '@/components/admin/vendors/VendorDetailsDialog';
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
      <VendorsTableCard
        formatDate={formatDate}
        getAccountStatusBadge={getAccountStatusBadge}
        getStatusBadge={getStatusBadge}
        handleToggleActive={handleToggleActive}
        handleViewVendor={handleViewVendor}
        loading={loading}
        page={page}
        pageSize={pageSize}
        setApproveModal={setApproveModal}
        setPage={setPage}
        setRejectModal={setRejectModal}
        setSelectedVendor={setSelectedVendor}
        totalCount={totalCount}
        totalPages={totalPages}
        vendors={vendors}
      />

      {/* Modal d'approbation */}
      <ApproveVendorDialog
        approveModal={approveModal}
        handleApprove={handleApprove}
        processingAction={processingAction}
        selectedVendor={selectedVendor}
        setApproveModal={setApproveModal}
      />

      {/* Modal de rejet */}
      <RejectVendorDialog
        handleReject={handleReject}
        processingAction={processingAction}
        rejectModal={rejectModal}
        rejectReason={rejectReason}
        selectedVendor={selectedVendor}
        setRejectModal={setRejectModal}
        setRejectReason={setRejectReason}
      />

      {/* Modal de visualisation */}
      <VendorDetailsDialog
        formatDate={formatDate}
        getAccountStatusBadge={getAccountStatusBadge}
        getStatusBadge={getStatusBadge}
        kycDetails={kycDetails}
        loadingKyc={loadingKyc}
        selectedVendor={selectedVendor}
        setApproveModal={setApproveModal}
        setRejectModal={setRejectModal}
        setViewVendorModal={setViewVendorModal}
        viewVendorModal={viewVendorModal}
      />
    </div>
  );
}