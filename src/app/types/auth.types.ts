export type AppRole = 'staff' | 'student'

export interface AppUserProfile {
  email: string
  role: AppRole
  name: string
  createdAt: Date
}

export type FirestoreTimestampLike = { toDate?: () => Date }

export type AppUserProfileDoc = Omit<AppUserProfile, 'createdAt'> & {
  createdAt: Date | string | FirestoreTimestampLike
}
