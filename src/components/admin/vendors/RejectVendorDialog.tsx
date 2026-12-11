import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Loader2, XCircle } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import type { Vendor } from '@/types/vendor';

interface RejectVendorDialogProps {
  handleReject: () => Promise<void>;
  processingAction: boolean;
  rejectModal: boolean;
  rejectReason: string;
  selectedVendor: Vendor;
  setRejectModal: React.Dispatch<React.SetStateAction<boolean>>;
  setRejectReason: React.Dispatch<React.SetStateAction<string>>;
}

export default function RejectVendorDialog({ handleReject, processingAction, rejectModal, rejectReason, selectedVendor, setRejectModal, setRejectReason }: RejectVendorDialogProps) {
  return (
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
  );
}
