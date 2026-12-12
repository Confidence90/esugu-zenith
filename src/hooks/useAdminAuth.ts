// src/hooks/useAdminAuth.ts - VERSION CORRIGÉE
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';
import { API_BASE_URL } from '@/config/api';

export interface AdminUser {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  is_staff?: boolean;
  is_superuser?: boolean;
  is_active?: boolean;
}

export function useAdminAuth() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  const getAdminToken = useCallback(() => {
    return localStorage.getItem('admin_access_token');
  }, []);

  const getAdminUser = useCallback((): AdminUser | null => {
    const userStr = localStorage.getItem('admin_user');
    if (!userStr) return null;
    
    try {
      const userData = JSON.parse(userStr);
      return userData.user || userData;
    } catch {
      return null;
    }
  }, []);

  // CORRECTION: Vérification admin avec l'endpoint dédié
  const checkAdminPermission = useCallback(async (token: string): Promise<boolean> => {
    try {
      console.log('🔍 Vérification des permissions admin...');
      
      const response = await axios.get(
        `${API_BASE_URL}/users/check-admin-permission/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 5000,
        }
      );

      const { is_admin, user } = response.data;
      
      console.log('✅ Résultat vérification admin:', {
        is_admin,
        user: {
          email: user.email,
          role: user.role,
          is_staff: user.is_staff,
          is_superuser: user.is_superuser
        }
      });

      return is_admin === true;
      
    } catch (error) {
      console.error('❌ Erreur vérification permissions admin:', error);
      return false;
    }
  }, []);

  const isAdminAuthenticated = useCallback(async (): Promise<boolean> => {
    const token = getAdminToken();
    const storedUser = getAdminUser();

    console.log('🔐 Vérification auth admin:', {
      token: token ? 'présent' : 'absent',
      storedUser: storedUser?.email || 'non trouvé'
    });

    if (!token || !storedUser) {
      console.log('❌ Token ou utilisateur manquant');
      return false;
    }

    try {
      // CORRECTION: Utiliser l'endpoint de vérification admin
      const isAdmin = await checkAdminPermission(token);
      
      if (!isAdmin) {
        console.log('❌ Utilisateur non admin - Déconnexion');
        logout();
        return false;
      }

      // Récupérer les informations utilisateur complètes
      const userResponse = await axios.get(
        `${API_BASE_URL}/users/me/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const userData = userResponse.data;
      const currentUser = userData.user || userData;
      
      console.log('✅ Utilisateur admin authentifié:', currentUser.email);

      // Mettre à jour les informations
      localStorage.setItem('admin_user', JSON.stringify(currentUser));
      setAdmin(currentUser);

      return true;

    } catch (error) {
      console.error('❌ Erreur vérification admin:', error);
      logout();
      return false;
    }
  }, [getAdminToken, getAdminUser, checkAdminPermission]);

  const login = useCallback(async (token: string, refreshToken: string, userData: any): Promise<boolean> => {
    console.log('🔑 Login admin - Données reçues:', userData);

    try {
      // CORRECTION: Vérifier les permissions admin AVANT de stocker
      const isAdmin = await checkAdminPermission(token);
      
      if (!isAdmin) {
        console.log('❌ Login refusé - Pas les droits admin');
        toast({
          title: "Accès refusé",
          description: "Vous n'avez pas les droits administrateur. Contactez le support.",
          variant: "destructive",
        });
        return false;
      }

      const user = userData.user || userData;
      
      localStorage.setItem('admin_access_token', token);
      localStorage.setItem('admin_refresh_token', refreshToken);
      localStorage.setItem('admin_user', JSON.stringify(user));
      setAdmin(user);

      console.log('✅ Admin connecté avec succès');
      return true;
      
    } catch (error) {
      console.error('❌ Erreur lors de la vérification admin:', error);
      toast({
        title: "Erreur de vérification",
        description: "Impossible de vérifier vos permissions administrateur.",
        variant: "destructive",
      });
      return false;
    }
  }, [checkAdminPermission, toast]);

  const logout = useCallback(() => {
    console.log('🚪 Déconnexion admin');
    localStorage.removeItem('admin_access_token');
    localStorage.removeItem('admin_refresh_token');
    localStorage.removeItem('admin_user');
    setAdmin(null);

    toast({
      title: "Déconnexion réussie",
      description: "Vous avez été déconnecté de l'espace administration",
    });

    navigate('/admin/login');
  }, [navigate, toast]);

  // Chargement initial
  useEffect(() => {
    const checkAuth = async () => {
      setLoading(true);
      try {
        const authenticated = await isAdminAuthenticated();
        console.log('🔄 Vérification auth initiale:', authenticated);

        if (!authenticated) {
          setAdmin(null);
          if (!window.location.pathname.includes('/admin/login')) {
            navigate('/admin/login', { replace: true });
          }
        }
      } catch (error) {
        console.error('Erreur vérification auth initiale:', error);
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [isAdminAuthenticated, navigate]);

  return {
    admin,
    loading,
    isAuthenticated: !!admin,
    login,
    logout,
    getToken: getAdminToken,
  };
}