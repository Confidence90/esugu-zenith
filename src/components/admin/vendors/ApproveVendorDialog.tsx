import { Button } from '@/components/ui/button';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Vendor } from '@/types/vendor';

interface ApproveVendorDialogProps {
  approveModal: boolean;
  handleApprove: () => Promise<void>;
  processingAction: boolean;
  selectedVendor: Vendor;
  setApproveModal: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function ApproveVendorDialog({ approveModal, handleApprove, processingAction, selectedVendor, setApproveModal }: ApproveVendorDialogProps) {
  return (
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
  );
}
