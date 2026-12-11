import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Loader2 } from 'lucide-react';

interface UserActionDialogProps {
  actionDialog: { open: boolean; action: string; title: string; description: string; confirmText: string; };
  executeAdminAction: () => Promise<void>;
  isProcessing: boolean;
  setActionDialog: React.Dispatch<React.SetStateAction<{ open: boolean; action: string; title: string; description: string; confirmText: string; }>>;
}

export default function UserActionDialog({ actionDialog, executeAdminAction, isProcessing, setActionDialog }: UserActionDialogProps) {
  return (
    <AlertDialog open={actionDialog.open} onOpenChange={(open) => setActionDialog(prev => ({ ...prev, open }))}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{actionDialog.title}</AlertDialogTitle>
          <AlertDialogDescription>
            {actionDialog.description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isProcessing}>Annuler</AlertDialogCancel>
          <AlertDialogAction 
            onClick={executeAdminAction}
            disabled={isProcessing}
            className={
              actionDialog.action.includes('desactiver') 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-blue-600 hover:bg-blue-700'
            }
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Traitement...
              </>
            ) : (
              actionDialog.confirmText
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
