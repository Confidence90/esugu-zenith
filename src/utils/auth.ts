// src/utils/auth.ts
export const checkAuthStatus = async (): Promise<boolean> => {
  const token = localStorage.getItem('access_token') || 
                localStorage.getItem('admin_access_token');
  
  if (!token) return false;
  
  try {
    const response = await fetch('http://localhost:8000/api/users/me/', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    return response.ok;
  } catch {
    return false;
  }
};