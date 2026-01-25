export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'delivered'
  | 'cancelled'

export interface MenuItemInput {
  id: string
  name: string
  price: number
}

export interface OrderItem {
  menuItemId: string
  name: string
  price: number
  quantity: number
}

export interface Order {
  id?: string
  userId: string
  userEmail: string
  items: OrderItem[]
  totalPrice: number
  status: OrderStatus
  createdAt: Date
  updatedAt?: Date
}

export type FirestoreTimestampLike = { toDate?: () => Date }

export type OrderDoc = Omit<Order, 'id' | 'createdAt' | 'updatedAt'> & {
  createdAt: Date | string | FirestoreTimestampLike
  updatedAt?: Date | string | FirestoreTimestampLike
}
