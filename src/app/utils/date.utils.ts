import { FirestoreTimestampLike } from '../types/menu.types'


export const toDate = (value: Date | string | FirestoreTimestampLike): Date => {
  if (value instanceof Date) return value
  if (typeof value === 'string') return new Date(value)
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return value.toDate()
  }
  return new Date(value as any)
}


export const isToday = (date: Date): boolean => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)

  const end = new Date()
  end.setHours(23, 59, 59, 999)

  const t = date instanceof Date ? date.getTime() : new Date(date as any).getTime()
  return t >= start.getTime() && t <= end.getTime()
}


export const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
