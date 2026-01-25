export interface MenuItem {
  id?: string
  name: string
  description: string
  price: number
  category: string
  imageUrl?: string
  available: boolean
  createdAt?: Date
}

export type FirestoreTimestampLike = { toDate?: () => Date }

export type MenuItemDoc = Omit<MenuItem, 'id' | 'createdAt'> & {
  createdAt?: Date | string | FirestoreTimestampLike
}
