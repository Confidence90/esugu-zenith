// Appels API propres aux vendeurs utilisés par l'administration.
// (La liste, les statistiques et le statut des vendeurs passent par usersApi.)
import { API_BASE_URL } from '@/config/api';

const getAuthToken = (): string | null =>
  localStorage.getItem('access_token') ||
  localStorage.getItem('admin_access_token') ||
  sessionStorage.getItem('access_token');

export const vendorApi = {
  /** Dossiers KYC d'un vendeur : { count, kyc_records: [...] }. */
  async getVendorKYCDetails(vendorId: number): Promise<any> {
    const token = getAuthToken();
    if (!token) {
      throw new Error('Utilisateur non authentifié');
    }

    const response = await fetch(`${API_BASE_URL}/users/admin/vendors/kyc/${vendorId}/`, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }
    return response.json();
  },
};
