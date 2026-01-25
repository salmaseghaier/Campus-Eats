import { FirebaseError } from '@angular/fire/app'

export interface FirebaseAuthErrorMap {
  [key: string]: string
}

const AUTH_ERROR_MESSAGES: FirebaseAuthErrorMap = {
  'auth/user-not-found': 'Aucun compte trouvé avec cet email',
  'auth/wrong-password': 'Mot de passe incorrect',
  'auth/invalid-email': 'Email invalide',
  'auth/email-already-in-use': 'Cet email est déjà utilisé',
  'auth/weak-password': 'Mot de passe trop faible',
  'auth/invalid-credential': 'Identifiants invalides',
  'auth/user-disabled': 'Ce compte a été désactivé',
  'auth/too-many-requests': 'Trop de tentatives. Veuillez réessayer plus tard',
  'auth/network-request-failed': 'Erreur de connexion réseau',
  'auth/operation-not-allowed': 'Opération non autorisée',
}

const FIRESTORE_ERROR_MESSAGES: FirebaseAuthErrorMap = {
  'permission-denied': "Vous n'avez pas la permission d'effectuer cette action",
  'not-found': 'Document non trouvé',
  'already-exists': 'Ce document existe déjà',
  'failed-precondition': 'Échec de la précondition',
  'unavailable': 'Service temporairement indisponible',
  'unauthenticated': 'Vous devez être connecté pour effectuer cette action',
}

export const mapFirebaseAuthError = (error: any): string => {
  if (error instanceof FirebaseError || error?.code) {
    const code = error.code as string
    return AUTH_ERROR_MESSAGES[code] || "Erreur lors de l'authentification"
  }
  return error?.message || "Une erreur s'est produite"
}

export const mapFirestoreError = (error: any): string => {
  if (error instanceof FirebaseError || error?.code) {
    const code = error.code as string
    return FIRESTORE_ERROR_MESSAGES[code] || 'Erreur lors de la communication avec la base de données'
  }
  return error?.message || "Une erreur s'est produite"
}

export const mapGenericError = (error: any, defaultMessage = "Une erreur s'est produite"): string => {
  if (error instanceof FirebaseError || error?.code) {
    return (
      AUTH_ERROR_MESSAGES[error.code] ||
      FIRESTORE_ERROR_MESSAGES[error.code] ||
      error.message ||
      defaultMessage
    )
  }
  return error?.message || defaultMessage
}
