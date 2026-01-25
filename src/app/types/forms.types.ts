import { AppRole } from './auth.types'

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  name: string
  email: string
  password: string
  confirmPassword: string
  role: AppRole
}

export interface MenuForm {
  name: string
  description: string
  price: number
  category: string
  imageUrl?: string
  available: boolean
}

export interface DashboardStats {
  totalOrders: number
  pendingOrders: number
  menuItemsCount: number
  todayRevenue: number
}

export interface StatusUi {
  color: 'warning' | 'primary' | 'success' | 'medium' | 'danger'
  text: string
  icon:
    | 'time-outline'
    | 'restaurant-outline'
    | 'checkmark-circle-outline'
    | 'checkmark-done-outline'
    | 'close-circle-outline'
    | 'ellipse-outline'
}
