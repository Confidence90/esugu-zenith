import { Button } from '@/components/ui/button';
import { CheckCircle, EyeOff, Star, StarOff } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface BulkProductActionDialogProps {
  bulkAction: string;
  handleBulkAction: () => Promise<void>;
  isBulkActionDialogOpen: boolean;
  selectedProducts: number[];
  setBulkAction: React.Dispatch<React.SetStateAction<string>>;
  setIsBulkActionDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function BulkProductActionDialog({ bulkAction, handleBulkAction, isBulkActionDialogOpen, selectedProducts, setBulkAction, setIsBulkActionDialogOpen }: BulkProductActionDialogProps) {
  return (
    <Dialog open={isBulkActionDialogOpen} onOpenChange={setIsBulkActionDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Actions en masse</DialogTitle>
          <DialogDescription>
            Appliquer une action à {selectedProducts.length} produit(s) sélectionné(s)
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('featured')}
            >
              <Star className="h-4 w-4 mr-2" />
              Mettre en vedette
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('unfeatured')}
            >
              <StarOff className="h-4 w-4 mr-2" />
              Retirer de la vedette
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('activate')}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Activer
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('deactivate')}
            >
              <EyeOff className="h-4 w-4 mr-2" />
              Désactiver
            </Button>
          </div>
        </div>
        
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setIsBulkActionDialogOpen(false)}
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
