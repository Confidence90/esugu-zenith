// src/utils/userUtils.ts
import type { User, VendorProfile } from "@/types/users";

// Vérifie si un utilisateur a un profil vendeur complet
export function hasVendorProfile(user: User): user is User & { vendor_profile: VendorProfile } {
  return !!user.vendor_profile && 
         typeof user.vendor_profile === 'object' && 
         'shop_name' in user.vendor_profile;
}

// Récupère le profil vendeur en toute sécurité
export function getVendorProfile(user: User): VendorProfile | null {
  if (hasVendorProfile(user)) {
    return user.vendor_profile;
  }
  return null;
}

// Vérifie le statut KYC
export function getKycStatus(user: User): 'pending' | 'approved' | 'rejected' {
  if (hasVendorProfile(user)) {
    return user.vendor_profile.status || 'pending';
  }
  return 'pending';
}

// Vérifie le statut de vérification
export function getVerificationStatus(user: User): 'pending' | 'verified' | 'rejected' {
  if (hasVendorProfile(user)) {
    return user.vendor_profile.verification_status || 'pending';
  }
  return 'pending';
}