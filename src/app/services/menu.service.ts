import { Injectable, inject } from '@angular/core'
import {
  Firestore,
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  doc,
  orderBy,
  query,
  updateDoc,
  where,
} from '@angular/fire/firestore'
import { firstValueFrom, Observable, map } from 'rxjs'
import { MenuItem, MenuItemDoc } from '../types/menu.types'
import { toDate } from '../utils'

export { MenuItem } from '../types/menu.types'

@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly firestore = inject(Firestore)

  async addMenuItem(item: Omit<MenuItem, 'id' | 'createdAt'>): Promise<string> {
    const colRef = collection(this.firestore, 'menu')
    const docRef = await addDoc(colRef, { ...item, createdAt: new Date() })
    return docRef.id
  }

  getMenuItems$(): Observable<MenuItem[]> {
    const colRef = collection(this.firestore, 'menu')
    const q = query(colRef, orderBy('createdAt', 'desc'))
    return this.mapMenuItemsStream(q)
  }

  getAvailableMenuItems$(): Observable<MenuItem[]> {
    const colRef = collection(this.firestore, 'menu')
    const q = query(colRef, where('available', '==', true))
    return this.mapMenuItemsStream(q).pipe(
      map((items) => items.sort((a, b) => {
        const aDate = a.createdAt?.getTime() ?? 0
        const bDate = b.createdAt?.getTime() ?? 0
        return bDate - aDate
      }))
    )
  }

  async getMenuItems(): Promise<MenuItem[]> {
    const items = await firstValueFrom(this.getMenuItems$())
    return items.sort((a, b) => {
      const aDate = a.createdAt?.getTime() ?? 0
      const bDate = b.createdAt?.getTime() ?? 0
      return bDate - aDate
    })
  }

  async getAvailableMenuItems(): Promise<MenuItem[]> {
    return firstValueFrom(this.getAvailableMenuItems$())
  }

  async updateMenuItem(id: string, patch: Partial<Omit<MenuItem, 'id'>>): Promise<void> {
    const docRef = doc(this.firestore, `menu/${id}`)
    await updateDoc(docRef, patch as any)
  }

  async deleteMenuItem(id: string): Promise<void> {
    const docRef = doc(this.firestore, `menu/${id}`)
    await deleteDoc(docRef)
  }

  private mapMenuItemsStream(q: any): Observable<MenuItem[]> {
    return (collectionData(q, { idField: 'id' }) as unknown as Observable<(MenuItemDoc & { id?: string })[]>).pipe(
      map((items) => items.map((x) => this.mapMenuItemDoc(x)))
    )
  }

  private mapMenuItemDoc(data: MenuItemDoc & { id?: string }): MenuItem {
    const createdAt = data.createdAt ? toDate(data.createdAt) : undefined
    const { createdAt: _createdAt, ...rest } = data as any

    return {
      ...(rest as Omit<MenuItem, 'createdAt'>),
      id: (data as any).id,
      createdAt,
    }
  }
}
