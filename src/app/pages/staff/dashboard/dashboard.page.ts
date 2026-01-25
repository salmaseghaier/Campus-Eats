import { Component, OnInit, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import {
  IonButton,
  IonButtons,
  IonCard,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone'
import { Router } from '@angular/router'
import { addIcons } from 'ionicons'
import {
  cashOutline,
  fastFood,
  logOut,
  receipt,
  receiptOutline,
  restaurant,
  restaurantOutline,
  timeOutline,
} from 'ionicons/icons'
import { AuthService } from '../../../services/auth.service'
import { MenuService } from '../../../services/menu.service'
import { Order, OrderService, OrderStatus } from '../../../services/order.service'
import { DashboardStats } from '../../../types/forms.types'
import { isToday } from '../../../utils'

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonButtons,
    IonButton,
    IonIcon,
    IonCard,
  ],
})
export class DashboardPage implements OnInit {
  private readonly authService = inject(AuthService)
  private readonly orderService = inject(OrderService)
  private readonly menuService = inject(MenuService)
  private readonly router = inject(Router)

  totalOrders = 0
  pendingOrders = 0
  menuItemsCount = 0
  todayRevenue = 0
  isLoading = false

  constructor() {
    addIcons({
      logOut,
      fastFood,
      receipt,
      receiptOutline,
      timeOutline,
      restaurantOutline,
      cashOutline,
      restaurant,
    })
  }

  ngOnInit(): void {
    void this.loadStats()
  }

  async loadStats(): Promise<void> {
    this.isLoading = true
    try {
      const [orders, menuItems] = await Promise.all([
        this.orderService.getAllOrders(),
        this.menuService.getMenuItems(),
      ])

      const stats = this.computeStats(orders, menuItems.length)
      this.applyStats(stats)
    } catch {
      this.applyStats({ totalOrders: 0, pendingOrders: 0, menuItemsCount: 0, todayRevenue: 0 })
    } finally {
      this.isLoading = false
    }
  }

  goToManageMenu(): void {
    void this.router.navigate(['/staff/manage-menu'])
  }

  goToOrdersManagement(): void {
    void this.router.navigate(['/staff/orders-management'])
  }

  async logout(): Promise<void> {
    await this.authService.logout()
  }

  private computeStats(orders: Order[], menuItemsCount: number): DashboardStats {
    const totalOrders = orders.length
    const pendingOrders = orders.filter((o) => o.status === ('pending' as OrderStatus)).length
    const todayRevenue = orders
      .filter((o) => isToday(o.createdAt))
      .reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0)

    return { totalOrders, pendingOrders, menuItemsCount, todayRevenue }
  }

  private applyStats(stats: DashboardStats): void {
    this.totalOrders = stats.totalOrders
    this.pendingOrders = stats.pendingOrders
    this.menuItemsCount = stats.menuItemsCount
    this.todayRevenue = stats.todayRevenue
  }
}
