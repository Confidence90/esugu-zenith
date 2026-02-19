// App.tsx - VERSION AVEC ROUTES PROTÉGÉES
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AdminLayout from "./components/admin/AdminLayout";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminRoute from "./components/auth/AdminRoute";
import Dashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import Vendors from "./pages/admin/Vendors";
import Products from "./pages/admin/Products";
import Finances from "./pages/admin/Finances";
import Orders from "./pages/admin/Orders";
import Moderation from "./pages/admin/Moderation";
import Events from "./pages/admin/Events";
//import NotificationsPage from "./pages/admin/NotificationsPage";
import Security from "./pages/admin/Security";
import Categories from "./pages/admin/Categories";
import Transactions from "./pages/admin/Transactions";
import {GeographyPage} from "./pages/admin/GeographyPage";
import { ReviewsPage } from "./pages/admin/ReviewsPage";
import NotificationsPage from "./pages/admin/NotificationsPage";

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
          <Route path="/admin/login" element={<AdminLogin />} />
          
          <Route path="/admin" element={
            <AdminRoute>
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/users" element={
            <AdminRoute>
              <AdminLayout>
                <Users />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/vendors" element={
            <AdminRoute>
              <AdminLayout>
                <Vendors />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/products" element={
            <AdminRoute>
              <AdminLayout>
                <Products />
              </AdminLayout>
            </AdminRoute>
          } />

          <Route path="/admin/reviews" element={
            <AdminRoute>
              <AdminLayout>
                <ReviewsPage />
              </AdminLayout>
            </AdminRoute>
          } />

          <Route path="/admin/geography" element={
            <AdminRoute>
              <AdminLayout>
                <GeographyPage />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/finances" element={
            <AdminRoute>
              <AdminLayout>
                <Finances />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/orders" element={
            <AdminRoute>
              <AdminLayout>
                <Orders />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/moderation" element={
            <AdminRoute>
              <AdminLayout>
                <Moderation />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/events" element={
            <AdminRoute>
              <AdminLayout>
                <Events />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/notifications" element={
            <AdminRoute>
              <AdminLayout>
                <NotificationsPage />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/security" element={
            <AdminRoute>
              <AdminLayout>
                <Security />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/categories" element={
            <AdminRoute>
              <AdminLayout>
                <Categories />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/transactions" element={
            <AdminRoute>
              <AdminLayout>
                <Transactions />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/settings" element={
            <AdminRoute>
              <AdminLayout>
                <Index />
              </AdminLayout>
            </AdminRoute>
          } />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;