import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface DeleteCategoryDialogProps {
  deleteDialogOpen: boolean;
  handleBulkDelete: () => Promise<void>;
  selectedCategories: number[];
  setDeleteDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function DeleteCategoryDialog({ deleteDialogOpen, handleBulkDelete, selectedCategories, setDeleteDialogOpen }: DeleteCategoryDialogProps) {
  return (
    <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirmer la suppression</DialogTitle>
          <DialogDescription>
            Êtes-vous sûr de vouloir supprimer {selectedCategories.length} catégorie(s) ?
            Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setDeleteDialogOpen(false)}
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
