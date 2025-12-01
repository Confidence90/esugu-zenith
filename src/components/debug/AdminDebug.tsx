// src/components/debug/AdminDebug.tsx (temporaire)
import { useEffect } from 'react';
import { useAdminAuth } from '@/hooks/useAdminAuth';

export default function AdminDebug() {
  const { admin, isAuthenticated, loading } = useAdminAuth();

  useEffect(() => {
    console.log('🔍 Debug Admin Auth:', {
      admin,
      isAuthenticated,
      loading,
      storage: {
        token: localStorage.getItem('admin_access_token'),
        user: localStorage.getItem('admin_user'),
      }
    });
  }, [admin, isAuthenticated, loading]);

  if (!admin) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-yellow-100 border border-yellow-400 p-3 rounded-lg text-xs">
      <strong>Debug Admin:</strong>
      <div>Email: {admin.email}</div>
      <div>Role: {admin.role}</div>
      <div>Staff: {admin.is_staff ? 'Oui' : 'Non'}</div>
      <div>Superuser: {admin.is_superuser ? 'Oui' : 'Non'}</div>
      <div>Authentifié: {isAuthenticated ? 'Oui' : 'Non'}</div>
    </div>
  );
}