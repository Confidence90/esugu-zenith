import { useState } from 'react';
import { Trash2, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface CleanupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCleanup: (options: CleanupOptions) => void;
}

interface CleanupOptions {
  deleteExpired: boolean;
  deleteOlderThan: string;
  deleteRead: boolean;
  deleteFailed: boolean;
}

export function CleanupModal({ open, onOpenChange, onCleanup }: CleanupModalProps) {
  const [deleteExpired, setDeleteExpired] = useState(true);
  const [deleteOlderThan, setDeleteOlderThan] = useState('30');
  const [deleteRead, setDeleteRead] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(true);
  const [confirmed, setConfirmed] = useState(false);

  const handleCleanup = () => {
    onCleanup({
      deleteExpired,
      deleteOlderThan,
      deleteRead,
      deleteFailed
    });
    setConfirmed(false);
    onOpenChange(false);
  };

  const hasOptions = deleteExpired || deleteOlderThan !== 'none' || deleteRead || deleteFailed;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-destructive" />
            Nettoyage Automatique
          </DialogTitle>
          <DialogDescription>
            Supprimez les anciennes notifications pour libérer de l'espace
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Cette action est irréversible. Les notifications supprimées ne pourront pas être récupérées.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Checkbox
                id="expired"
                checked={deleteExpired}
                onCheckedChange={(checked) => setDeleteExpired(checked as boolean)}
              />
              <div className="flex-1">
                <Label htmlFor="expired" className="flex items-center gap-2 cursor-pointer">
                  <Clock className="h-4 w-4 text-warning" />
                  Notifications expirées
                </Label>
                <p className="text-sm text-muted-foreground">
                  Supprime toutes les notifications ayant dépassé leur date d'expiration
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Supprimer les notifications plus anciennes que</Label>
              <Select value={deleteOlderThan} onValueChange={setDeleteOlderThan}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Ne pas supprimer</SelectItem>
                  <SelectItem value="7">7 jours</SelectItem>
                  <SelectItem value="30">30 jours</SelectItem>
                  <SelectItem value="60">60 jours</SelectItem>
                  <SelectItem value="90">90 jours</SelectItem>
                  <SelectItem value="180">6 mois</SelectItem>
                  <SelectItem value="365">1 an</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-3">
              <Checkbox
                id="read"
                checked={deleteRead}
                onCheckedChange={(checked) => setDeleteRead(checked as boolean)}
              />
              <div className="flex-1">
                <Label htmlFor="read" className="flex items-center gap-2 cursor-pointer">
                  <CheckCircle className="h-4 w-4 text-success" />
                  Notifications lues par tous
                </Label>
                <p className="text-sm text-muted-foreground">
                  Supprime les notifications que tous les destinataires ont lues
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Checkbox
                id="failed"
                checked={deleteFailed}
                onCheckedChange={(checked) => setDeleteFailed(checked as boolean)}
              />
              <div className="flex-1">
                <Label htmlFor="failed" className="flex items-center gap-2 cursor-pointer">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  Notifications échouées
                </Label>
                <p className="text-sm text-muted-foreground">
                  Supprime les notifications qui n'ont pas pu être envoyées
                </p>
              </div>
            </div>
          </div>

          {hasOptions && (
            <div className="flex items-center space-x-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <Checkbox
                id="confirm"
                checked={confirmed}
                onCheckedChange={(checked) => setConfirmed(checked as boolean)}
              />
              <Label htmlFor="confirm" className="text-sm cursor-pointer">
                Je comprends que cette action est irréversible
              </Label>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleCleanup}
            disabled={!hasOptions || !confirmed}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Lancer le nettoyage
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}