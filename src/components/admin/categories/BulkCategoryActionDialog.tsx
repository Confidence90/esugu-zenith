import { ArrowUpDown, CheckCircle, Download, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface BulkCategoryActionDialogProps {
  bulkAction: string;
  bulkActionDialogOpen: boolean;
  handleBulkAction: () => Promise<void>;
  selectedCategories: number[];
  setBulkAction: React.Dispatch<React.SetStateAction<string>>;
  setBulkActionDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function BulkCategoryActionDialog({ bulkAction, bulkActionDialogOpen, handleBulkAction, selectedCategories, setBulkAction, setBulkActionDialogOpen }: BulkCategoryActionDialogProps) {
  return (
    <Dialog open={bulkActionDialogOpen} onOpenChange={setBulkActionDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Actions en masse</DialogTitle>
          <DialogDescription>
            Appliquer une action à {selectedCategories.length} catégorie(s) sélectionnée(s)
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('move')}
            >
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Déplacer vers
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
              <XCircle className="h-4 w-4 mr-2" />
              Désactiver
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => setBulkAction('export')}
            >
              <Download className="h-4 w-4 mr-2" />
              Exporter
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
