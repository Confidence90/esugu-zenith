import { Button } from '@/components/ui/button';
import { Calendar, CheckCircle, Eye, Mail, MoreVertical, Phone, Store, UserCheck, UserX, Users, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Vendor } from '@/types/vendor';

interface VendorsTableCardProps {
  formatDate: (dateString: string) => string;
  getAccountStatusBadge: (vendor: Vendor) => JSX.Element;
  getStatusBadge: (vendor: Vendor) => JSX.Element;
  handleToggleActive: (vendor: Vendor, isActive: boolean) => Promise<void>;
  handleViewVendor: (vendor: Vendor) => Promise<void>;
  loading: boolean;
  page: number;
  pageSize: number;
  setApproveModal: React.Dispatch<React.SetStateAction<boolean>>;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  setRejectModal: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedVendor: React.Dispatch<React.SetStateAction<Vendor>>;
  totalCount: number;
  totalPages: number;
  vendors: Vendor[];
}

export default function VendorsTableCard({ formatDate, getAccountStatusBadge, getStatusBadge, handleToggleActive, handleViewVendor, loading, page, pageSize, setApproveModal, setPage, setRejectModal, setSelectedVendor, totalCount, totalPages, vendors }: VendorsTableCardProps) {
  return (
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
  );
}
