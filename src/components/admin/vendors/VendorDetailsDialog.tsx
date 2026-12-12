import { AlertCircle, CheckCircle, FileText, Shield, Store, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mediaUrl } from '@/config/api';
import type { Vendor } from '@/types/vendor';

interface VendorDetailsDialogProps {
  formatDate: (dateString: string) => string;
  getAccountStatusBadge: (vendor: Vendor) => JSX.Element;
  getStatusBadge: (vendor: Vendor) => JSX.Element;
  kycDetails: any;
  loadingKyc: boolean;
  selectedVendor: Vendor;
  setApproveModal: React.Dispatch<React.SetStateAction<boolean>>;
  setRejectModal: React.Dispatch<React.SetStateAction<boolean>>;
  setViewVendorModal: React.Dispatch<React.SetStateAction<boolean>>;
  viewVendorModal: boolean;
}

export default function VendorDetailsDialog({ formatDate, getAccountStatusBadge, getStatusBadge, kycDetails, loadingKyc, selectedVendor, setApproveModal, setRejectModal, setViewVendorModal, viewVendorModal }: VendorDetailsDialogProps) {
  return (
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
                  href={mediaUrl(kycDetails.id_front_image)} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={mediaUrl(kycDetails.id_front_image)}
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
                  href={mediaUrl(kycDetails.id_back_image)} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={mediaUrl(kycDetails.id_back_image)}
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
                  href={mediaUrl(kycDetails.selfie_with_id)} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={mediaUrl(kycDetails.selfie_with_id)}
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
                  href={mediaUrl(kycDetails.proof_of_address)} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={mediaUrl(kycDetails.proof_of_address)}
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
                  href={mediaUrl(kycDetails.business_registration)} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={mediaUrl(kycDetails.business_registration)}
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
  );
}
