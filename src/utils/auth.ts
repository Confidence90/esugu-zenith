import { API_BASE_URL } from '@/config/api';
// src/utils/auth.ts
export const checkAuthStatus = async (): Promise<boolean> => {
  const token = localStorage.getItem('access_token') || 
                localStorage.getItem('admin_access_token');
  
  if (!token) return false;
  
  try {
    const response = await fetch(`${API_BASE_URL}/users/me/`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    return response.ok;
  } catch {
    return false;
  }
};