// src/components/admin/AdminLayout.tsx - VERSION CORRIGÉE
import { ReactNode, useState, useEffect } from "react";
import AdminAuthDebug from '@/components/debug/AdminAuthDebug';
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  DollarSign,
  ShoppingCart,
  MessageSquare,
  Calendar,
  Bell,
  Shield,
  Settings,
  Menu,
  X,
  ChevronRight,
  LogOut,
  LogIn,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
  badge?: number;
  adminOnly?: boolean;
}

const menuItems: MenuItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
  { icon: Users, label: "Utilisateurs", path: "/admin/users" },
  { icon: Store, label: "Vendeurs", path: "/admin/vendors" },
  { icon: Package, label: "Produits", path: "/admin/products" },
  { icon: DollarSign, label: "Finances", path: "/admin/finances" },
  { icon: ShoppingCart, label: "Commandes", path: "/admin/orders" },
  { icon: MessageSquare, label: "Modération", path: "/admin/moderation" },
  { icon: Calendar, label: "Événements", path: "/admin/events" },
  { icon: Bell, label: "Notifications", path: "/admin/notifications" },
  { icon: Shield, label: "Sécurité", path: "/admin/security" },
  { icon: Package, label: "Catégories", path: "/admin/categories" },
  { icon: DollarSign, label: "Transactions", path: "/admin/transactions" },
  { icon: Settings, label: "Paramètres", path: "/admin/settings", adminOnly: true },
];

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, logout, isAuthenticated, loading } = useAdminAuth();

  const isActivePath = (path: string) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname.startsWith(path);
  };

  const handleLogin = () => {
    navigate("/admin/login");
  };

  const handleLogout = () => {
    logout();
  };

  const filteredMenuItems = menuItems.filter(item => 
    !item.adminOnly || (item.adminOnly && admin?.is_superuser)
  );

  // Rediriger vers login si non authentifié
  useEffect(() => {
    if (!loading && !isAuthenticated && location.pathname !== '/admin/login') {
      navigate('/admin/login', { 
        replace: true,
        state: { from: location }
      });
    }
  }, [isAuthenticated, loading, location, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-8 w-64" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
     
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col bg-sidebar border-r border-sidebar-border">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0 px-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-sidebar-foreground">E-Sugu Admin</h1>
                <p className="text-xs text-sidebar-foreground/60">
                  {isAuthenticated ? "Panneau d'administration" : "Connexion requise"}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation - Seulement si authentifié */}
          {isAuthenticated ? (
            <nav className="flex-1 px-4 space-y-1">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = isActivePath(item.path);
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "group flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-base",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    )}
                  >
                    <Icon className={cn(
                      "w-5 h-5 transition-colors",
                      isActive ? "text-blue-500" : "text-sidebar-foreground/70 group-hover:text-sidebar-foreground"
                    )} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-destructive text-destructive-foreground">
                        {item.badge}
                      </span>
                    )}
                    {isActive && (
                      <ChevronRight className="w-4 h-4 text-blue-500" />
                    )}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <div className="flex-1 flex items-center justify-center px-4">
              <div className="text-center">
                <p className="text-sidebar-foreground/60 text-sm mb-4">
                  Veuillez vous connecter pour accéder au panneau d'administration
                </p>
                <Button onClick={handleLogin}>
                  <LogIn className="w-4 h-4 mr-2" />
                  Se connecter
                </Button>
              </div>
            </div>
          )}

          {/* User Profile ou Login */}
          <div className="flex-shrink-0 px-4 pt-4 border-t border-sidebar-border">
            {isAuthenticated && admin ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-sidebar-accent/30">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold">
                    {admin?.first_name?.[0]?.toUpperCase() || admin?.email?.[0]?.toUpperCase() || 'A'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-sidebar-foreground truncate">
                      {admin.first_name && admin.last_name 
                        ? `${admin.first_name} ${admin.last_name}`
                        : admin.email
                      }
                    </p>
                    <p className="text-xs text-sidebar-foreground/60 truncate">
                      {admin.role === 'admin' ? 'Administrateur' : 
                       admin.is_superuser ? 'Super Admin' : 'Staff'}
                    </p>
                  </div>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Paramètres
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium">{admin.email}</p>
                        <p className="text-xs text-muted-foreground">
                          {admin.role === 'admin' ? 'Administrateur' : 
                           admin.is_superuser ? 'Super Admin' : 'Staff'}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/admin/settings')}>
                      <User className="w-4 h-4 mr-2" />
                      Profil administrateur
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={handleLogout}
                      className="text-destructive focus:text-destructive"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Se déconnecter
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Button 
                onClick={handleLogin}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Se connecter
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-72">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-card border-b border-border shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            
            <div className="flex-1" />
            
            <div className="flex items-center gap-2">
              {isAuthenticated && admin && (
                <div className="flex items-center gap-3 mr-4">
                  <span className="text-sm text-muted-foreground hidden sm:block">
                    Connecté en tant que <strong>{admin.email}</strong>
                  </span>
                </div>
              )}
              
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          
          {/* Sidebar Mobile */}
          <aside className="fixed inset-y-0 left-0 w-72 bg-sidebar border-r border-sidebar-border z-50 lg:hidden">
            <div className="flex flex-col h-full pt-5 pb-4">
              {/* Header */}
              <div className="flex items-center justify-between px-6 mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-sidebar-foreground">E-Sugu Admin</h1>
                    <p className="text-xs text-sidebar-foreground/60">
                      {isAuthenticated ? "Panneau d'administration" : "Connexion requise"}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(false)}
                  className="text-sidebar-foreground"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Navigation Mobile */}
              {isAuthenticated ? (
                <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                  {filteredMenuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = isActivePath(item.path);
                    
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "group flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-base",
                          isActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                        )}
                      >
                        <Icon className={cn(
                          "w-5 h-5 transition-colors",
                          isActive ? "text-blue-500" : "text-sidebar-foreground/70 group-hover:text-sidebar-foreground"
                        )} />
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-destructive text-destructive-foreground">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>
              ) : (
                <div className="flex-1 flex items-center justify-center px-4">
                  <Button onClick={handleLogin} className="w-full">
                    <LogIn className="w-4 h-4 mr-2" />
                    Se connecter
                  </Button>
                </div>
              )}

              {/* User Profile Mobile */}
              <div className="flex-shrink-0 px-4 pt-4 border-t border-sidebar-border">
                {isAuthenticated && admin && (
                  <Button 
                    variant="ghost" 
                    onClick={handleLogout}
                    className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Se déconnecter
                  </Button>
                )}
              </div>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}