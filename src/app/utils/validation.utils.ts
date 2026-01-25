export interface ValidationResult<T = void> {
  ok: true
  data?: T
}

export interface ValidationError {
  ok: false
  message: string
}

export type ValidationResponse<T = void> = ValidationResult<T> | ValidationError

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.trim())
}

export const validatePassword = (password: string, minLength = 6): ValidationResponse => {
  if (password.length < minLength) {
    return {
      ok: false,
      message: `Le mot de passe doit contenir au moins ${minLength} caractères`,
    }
  }
  return { ok: true }
}

export const validateRequired = (value: string, fieldName: string): ValidationResponse => {
  if (!value || value.trim().length === 0) {
    return { ok: false, message: `${fieldName} est requis` }
  }
  return { ok: true }
}

export const validatePasswordMatch = (
  password: string,
  confirmPassword: string
): ValidationResponse => {
  if (password !== confirmPassword) {
    return { ok: false, message: 'Les mots de passe ne correspondent pas' }
  }
  return { ok: true }
}

export const validatePrice = (price: number): ValidationResponse => {
  if (!Number.isFinite(price) || price <= 0) {
    return { ok: false, message: 'Le prix doit être un nombre positif' }
  }
  return { ok: true }
}

export const validateQuantity = (quantity: number): ValidationResponse => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, message: 'La quantité doit être un nombre entier positif' }
  }
  return { ok: true }
}
