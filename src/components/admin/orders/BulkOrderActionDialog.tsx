import { Button } from '@/components/ui/button';
import { CheckCircle, Package, Truck, XCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface BulkOrderActionDialogProps {
  bulkAction: string;
  bulkActionDialogOpen: boolean;
  handleBulkAction: () => Promise<void>;
  selectedOrders: number[];
  setBulkAction: React.Dispatch<React.SetStateAction<string>>;
  setBulkActionDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function BulkOrderActionDialog({ bulkAction, bulkActionDialogOpen, handleBulkAction, selectedOrders, setBulkAction, setBulkActionDialogOpen }: BulkOrderActionDialogProps) {
  return (
    <Dialog open={bulkActionDialogOpen} onOpenChange={setBulkActionDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Actions en masse</DialogTitle>
          <DialogDescription>
            Appliquer une action à {selectedOrders.length} commande(s) sélectionnée(s)
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('confirm')}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Confirmer
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('ship')}
            >
              <Truck className="h-4 w-4 mr-2" />
              Marquer comme expédié
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('deliver')}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Marquer comme livré
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('package')}
            >
              <Package className="h-4 w-4 mr-2" />
              Marquer comme emballé
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('cancel')}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Annuler
            </Button>
          </div>
        </div>
        
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setBulkActionDialogOpen(false)}
          >
            Annuler
          </Button>
          <Button
            onClick={handleBulkAction}
            disabled={!bulkAction}
          >
            Appliquer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
