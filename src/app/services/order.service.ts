import { Injectable, inject } from '@angular/core'
import {
  Firestore,
  addDoc,
  collection,
  collectionData,
  doc,
  orderBy,
  query,
  updateDoc,
  where,
} from '@angular/fire/firestore'
import { Auth } from '@angular/fire/auth'
import { firstValueFrom } from 'rxjs'
import {
  OrderStatus,
  MenuItemInput,
  OrderItem,
  Order,
  OrderDoc,
} from '../types/order.types'
import { toDate } from '../utils'

export { OrderStatus, MenuItemInput, OrderItem, Order } from '../types/order.types'

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly firestore = inject(Firestore)
  private readonly auth = inject(Auth)
  private cart: OrderItem[] = []

  addToCart(item: MenuItemInput): void {
    const existing = this.cart.find((x) => x.menuItemId === item.id)
    if (existing) {
      this.cart = this.cart.map((x) =>
        x.menuItemId === item.id ? { ...x, quantity: x.quantity + 1 } : x
      )
      return
    }

    this.cart = [
      ...this.cart,
      { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 },
    ]
  }

  removeFromCart(menuItemId: string): void {
    this.cart = this.cart.filter((x) => x.menuItemId !== menuItemId)
  }

  updateQuantity(menuItemId: string, quantity: number): void {
    const q = Math.floor(quantity)

    if (q <= 0) {
      this.removeFromCart(menuItemId)
      return
    }

    this.cart = this.cart.map((x) =>
      x.menuItemId === menuItemId ? { ...x, quantity: q } : x
    )
  }

  getCart(): ReadonlyArray<OrderItem> {
    return this.cart
  }

  getCartTotal(): number {
    return this.cart.reduce((sum, x) => sum + x.price * x.quantity, 0)
  }

  clearCart(): void {
    this.cart = []
  }

  async placeOrder(): Promise<string> {
    const currentUser = this.auth.currentUser
    if (!currentUser) throw new Error('Utilisateur non connecté')
    if (this.cart.length === 0) throw new Error('Le panier est vide')

    const order: Omit<Order, 'id' | 'updatedAt'> = {
      userId: currentUser.uid,
      userEmail: currentUser.email ?? '',
      items: [...this.cart],
      totalPrice: this.getCartTotal(),
      status: 'pending',
      createdAt: new Date(),
    }

    const ordersCollection = collection(this.firestore, 'orders')
    const docRef = await addDoc(ordersCollection, order)
    this.clearCart()
    return docRef.id
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    const ordersCollection = collection(this.firestore, 'orders')
    const q = query(ordersCollection, where('userId', '==', userId))

    const orders$ = collectionData(q, { idField: 'id' })
    const raw = (await firstValueFrom(orders$)) as Array<
      OrderDoc & { id: string }
    >

    return raw
      .map((d) => this.mapOrderDoc(d))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  async getAllOrders(): Promise<Order[]> {
    const ordersCollection = collection(this.firestore, 'orders')
    const q = query(ordersCollection, orderBy('createdAt', 'desc'))

    const orders$ = collectionData(q, { idField: 'id' })
    const raw = (await firstValueFrom(orders$)) as Array<
      OrderDoc & { id: string }
    >

    return raw.map((d) => this.mapOrderDoc(d))
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    const orderDoc = doc(this.firestore, `orders/${orderId}`)
    await updateDoc(orderDoc, { status, updatedAt: new Date() })
  }

  private mapOrderDoc(data: OrderDoc & { id?: string }): Order {
    const createdAt = toDate(data.createdAt)
    const updatedAt = data.updatedAt ? toDate(data.updatedAt) : undefined

    const { createdAt: _createdAt, updatedAt: _updatedAt, ...rest } = data as any

    return {
      ...(rest as Omit<Order, 'createdAt' | 'updatedAt'>),
      id: (data as any).id,
      createdAt,
      updatedAt,
    }
  }
}
