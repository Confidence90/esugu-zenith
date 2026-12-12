import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import type { User } from '@/types/users';

interface UsersHeaderProps {
  debugFilter: () => void;
  loadVendors: () => Promise<void>;
  setShowVendorsTab: React.Dispatch<React.SetStateAction<boolean>>;
  showVendorsTab: boolean;
  users: User[];
  vendorsStats: any;
}

export default function UsersHeader({ debugFilter, loadVendors, setShowVendorsTab, showVendorsTab, users, vendorsStats }: UsersHeaderProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {showVendorsTab ? 'Gestion des vendeurs' : 'Gestion des utilisateurs'}
          </h1>
          <p className="text-muted-foreground">
            {showVendorsTab 
              ? `${users.filter(u => u.role === 'seller' || u.is_seller).length} vendeur(s) sur la plateforme`
              : `${users.length} utilisateur(s) sur la plateforme`
            }
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="icon"
            onClick={debugFilter}
            title="Déboguer les filtres"
          >
            🐛
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Exporter
          </Button>
        </div>
      </div>
    
      {/* Onglets */}
      <div className="flex border-b">
        <button
          className={`px-4 py-2 font-medium ${!showVendorsTab ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          onClick={() => setShowVendorsTab(false)}
        >
          👥 Tous les utilisateurs
        </button>
        <button
          className={`px-4 py-2 font-medium ${showVendorsTab ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          onClick={() => {
            setShowVendorsTab(true);
            loadVendors();
          }}
        >
          🛒 Vendeurs {vendorsStats && `(${vendorsStats.total_vendors})`}
        </button>
      </div>
    </div>
  );
}
