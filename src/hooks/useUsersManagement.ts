// src/hooks/useUsersManagement.ts - VERSION SIMPLIFIÉE
import { useState, useEffect } from 'react';
import { usersApi } from '@/services/usersApi';
import type { User, Stats } from '@/types/users';

export function useUsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async (params?: {
    role?: string;
    search?: string;
    is_active?: boolean;
  }) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Fetching users with params:', params);
      
      const [usersResponse, statsData] = await Promise.all([
        usersApi.getUsers(params),
        usersApi.getUserStats(),
      ]);
      
      console.log('✅ Users data loaded:', usersResponse);
      console.log('✅ Stats data loaded:', statsData);
      
      // 🔥 CORRECTION: Extraction sécurisée des données utilisateurs
      const usersData = extractUsersFromResponse(usersResponse);
      
      // Normalisation des données
      const enrichedUsers = usersData.map(user => normalizeUserData(user));
      
      setUsers(enrichedUsers);
      setStats(statsData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement des utilisateurs';
      setError(errorMessage);
      console.error('❌ Error fetching users:', err);
      
      // Mettre des données vides en cas d'erreur
      setUsers([]);
      setStats(getDefaultStats());
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (userId: number, data: Partial<User>) => {
    try {
      console.log('🔄 Updating user:', userId, data);
      const updatedUser = await usersApi.updateUser(userId, data);
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, ...updatedUser } : user
      ));
      return updatedUser;
    } catch (err) {
      console.error('❌ Error updating user:', err);
      throw new Error('Erreur lors de la mise à jour');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    stats,
    loading,
    error,
    refetch: fetchUsers,
    updateUser,
  };
}

// 🔥 FONCTION D'EXTRACTION DES DONNÉES
function extractUsersFromResponse(response: any): any[] {
  if (Array.isArray(response)) {
    return response;
  }
  
  if (response && typeof response === 'object') {
    // Format avec pagination
    if ('results' in response) {
      return response.results || [];
    }
    // Format avec données directes
    if ('data' in response) {
      return response.data || [];
    }
    // Si c'est un objet utilisateur unique
    if ('id' in response && 'email' in response) {
      return [response];
    }
  }
  
  return [];
}

// 🔥 FONCTION DE NORMALISATION
function normalizeUserData(user: any): User {
  return {
    id: user.id || 0,
    email: user.email || '',
    first_name: user.first_name || user.firstName || '',
    last_name: user.last_name || user.lastName || '',
    username: user.username || user.email?.split('@')[0] || '',
    phone: user.phone || '',
    country_code: user.country_code || '+223',
    location: user.location || '',
    role: user.role || (user.is_seller ? 'seller' : 'buyer'),
    is_staff: user.is_staff || false,
    is_superuser: user.is_superuser || false,
    is_active: user.is_active !== undefined ? user.is_active : true,
    is_verified: user.is_verified !== undefined ? user.is_verified : true,
    is_seller: user.is_seller || user.role === 'seller',
    is_seller_pending: user.is_seller_pending || false,
    auth_provider: user.auth_provider || 'email',
    created_at: user.created_at || user.createdAt || new Date().toISOString(),
    last_login: user.last_login || user.lastLogin || null,
    vendor_profile: user.vendor_profile || null
  };
}

function getDefaultStats(): Stats {
  return {
    total_users: 0,
    active_users: 0,
    sellers_count: 0,
    new_users_today: 0,
    role_distribution: {
      buyer: 0,
      seller: 0,
      admin: 0,
    },
  };
}