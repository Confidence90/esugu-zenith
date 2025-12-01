// src/components/debug/AdminAuthDebug.tsx
import { useEffect } from 'react';
import { useAdminAuth } from '@/hooks/useAdminAuth';

export default function AdminAuthDebug() {
  const { admin, isAuthenticated, loading } = useAdminAuth();

  useEffect(() => {
    console.log('🔍 DEBUG Admin Auth:', {
      admin: admin ? {
        email: admin.email,
        role: admin.role,
        is_staff: admin.is_staff,
        is_superuser: admin.is_superuser,
        is_active: admin.is_active
      } : null,
      isAuthenticated,
      loading,
      storage: {
        token: localStorage.getItem('admin_access_token') ? 'présent' : 'absent',
        user: localStorage.getItem('admin_user') ? 'présent' : 'absent'
      }
    });
  }, [admin, isAuthenticated, loading]);

  if (loading) return <div className="p-4 bg-blue-100">Chargement...</div>;

  return (
    <div className="fixed bottom-4 left-4 bg-yellow-100 border border-yellow-400 p-4 rounded-lg text-xs max-w-md z-50">
      <strong>🔍 Debug Admin Auth:</strong>
      <div>Email: {admin?.email || 'Non connecté'}</div>
      <div>Role: {admin?.role || 'N/A'}</div>
      <div>Staff: {admin?.is_staff ? 'Oui' : 'Non'}</div>
      <div>Superuser: {admin?.is_superuser ? 'Oui' : 'Non'}</div>
      <div>Authentifié: {isAuthenticated ? '✅ Oui' : '❌ Non'}</div>
      <div>Token: {localStorage.getItem('admin_access_token') ? '✅ Présent' : '❌ Absent'}</div>
    </div>
  );
}