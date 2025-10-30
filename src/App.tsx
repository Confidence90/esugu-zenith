import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AdminLayout from "./components/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import Vendors from "./pages/admin/Vendors";
import Products from "./pages/admin/Products";
import Finances from "./pages/admin/Finances";
import Orders from "./pages/admin/Orders";
import Moderation from "./pages/admin/Moderation";
import Events from "./pages/admin/Events";
import Notifications from "./pages/admin/Notifications";
import Security from "./pages/admin/Security";
import Categories from "./pages/admin/Categories";
import Transactions from "./pages/admin/Transactions";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout><Dashboard /></AdminLayout>} />
          <Route path="/admin/users" element={<AdminLayout><Users /></AdminLayout>} />
          <Route path="/admin/vendors" element={<AdminLayout><Vendors /></AdminLayout>} />
          <Route path="/admin/products" element={<AdminLayout><Products /></AdminLayout>} />
          <Route path="/admin/finances" element={<AdminLayout><Finances /></AdminLayout>} />
          <Route path="/admin/orders" element={<AdminLayout><Orders /></AdminLayout>} />
          <Route path="/admin/moderation" element={<AdminLayout><Moderation /></AdminLayout>} />
          <Route path="/admin/events" element={<AdminLayout><Events /></AdminLayout>} />
          <Route path="/admin/notifications" element={<AdminLayout><Notifications /></AdminLayout>} />
          <Route path="/admin/security" element={<AdminLayout><Security /></AdminLayout>} />
          <Route path="/admin/categories" element={<AdminLayout><Categories /></AdminLayout>} />
          <Route path="/admin/transactions" element={<AdminLayout><Transactions /></AdminLayout>} />
          <Route path="/admin/settings" element={<AdminLayout><Index /></AdminLayout>} />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
