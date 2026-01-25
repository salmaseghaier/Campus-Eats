import { Component, OnInit, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone'
import { addIcons } from 'ionicons'
import {
  checkmarkCircleOutline,
  checkmarkDoneOutline,
  closeCircleOutline,
  ellipseOutline,
  receiptOutline,
  refresh,
  restaurantOutline,
  timeOutline,
} from 'ionicons/icons'
import { AuthService } from '../../../services/auth.service'
import { Order, OrderStatus, OrderService } from '../../../services/order.service'
import { StatusUi } from '../../../types/forms.types'

const STATUS_UI: Record<OrderStatus, StatusUi> = {
  pending: { color: 'warning', text: 'En attente', icon: 'time-outline' },
  preparing: { color: 'primary', text: 'En préparation', icon: 'restaurant-outline' },
  ready: { color: 'success', text: 'Prête', icon: 'checkmark-circle-outline' },
  delivered: { color: 'medium', text: 'Livrée', icon: 'checkmark-done-outline' },
  cancelled: { color: 'danger', text: 'Annulée', icon: 'close-circle-outline' },
}

@Component({
  selector: 'app-orders',
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonButtons,
    IonBackButton,
    IonCard,
    IonButton,
    IonIcon,
  ],
})
export class OrdersPage implements OnInit {
  private readonly orderService = inject(OrderService)
  private readonly authService = inject(AuthService)

  orders: Order[] = []
  isLoading = false

  constructor() {
    addIcons({
      refresh,
      receiptOutline,
      timeOutline,
      restaurantOutline,
      checkmarkCircleOutline,
      checkmarkDoneOutline,
      closeCircleOutline,
      ellipseOutline,
    })
  }

  ngOnInit(): void {
    void this.loadOrders()
  }

  ionViewWillEnter(): void {
    void this.loadOrders()
  }

  getStatusColor(status: OrderStatus): StatusUi['color'] {
    return STATUS_UI[status].color
  }

  getStatusText(status: OrderStatus): string {
    return STATUS_UI[status].text
  }

  getStatusIcon(status: OrderStatus): StatusUi['icon'] {
    return STATUS_UI[status].icon
  }

  async refreshOrders(): Promise<void> {
    await this.loadOrders()
  }

  private async loadOrders(): Promise<void> {
    this.isLoading = true
    try {
      const currentUser = this.authService.getCurrentUser()
      if (!currentUser) {
        this.orders = []
        return
      }
      this.orders = await this.orderService.getUserOrders(currentUser.uid)
    } catch {
      this.orders = []
    } finally {
      this.isLoading = false
    }
  }
}
