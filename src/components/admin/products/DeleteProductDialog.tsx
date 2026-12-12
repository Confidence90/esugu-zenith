import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface DeleteProductDialogProps {
  handleBulkDelete: () => Promise<void>;
  isDeleteDialogOpen: boolean;
  selectedProducts: number[];
  setIsDeleteDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function DeleteProductDialog({ handleBulkDelete, isDeleteDialogOpen, selectedProducts, setIsDeleteDialogOpen }: DeleteProductDialogProps) {
  return (
    <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirmer la suppression</DialogTitle>
          <DialogDescription>
            Êtes-vous sûr de vouloir supprimer {selectedProducts.length} produit(s) ?
            Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setIsDeleteDialogOpen(false)}
          >
            Annuler
          </Button>
          <Button
            variant="destructive"
            onClick={handleBulkDelete}
          >
            Supprimer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
