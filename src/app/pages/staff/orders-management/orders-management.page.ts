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
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone'
import { addIcons } from 'ionicons'
import {
  checkmarkCircleOutline,
  checkmarkDoneOutline,
  closeCircleOutline,
  ellipseOutline,
  personOutline,
  receiptOutline,
  refresh,
  restaurantOutline,
  timeOutline,
} from 'ionicons/icons'
import { NotificationService } from '../../../services/notification.service'
import { Order, OrderService, OrderStatus } from '../../../services/order.service'
import { ToastColor } from '../../../types/common.types'
import { StatusUi } from '../../../types/forms.types'

const STATUS_UI: Record<OrderStatus, StatusUi> = {
  pending: { color: 'warning', text: 'En attente', icon: 'time-outline' },
  preparing: { color: 'primary', text: 'En préparation', icon: 'restaurant-outline' },
  ready: { color: 'success', text: 'Prête', icon: 'checkmark-circle-outline' },
  delivered: { color: 'medium', text: 'Livrée', icon: 'checkmark-done-outline' },
  cancelled: { color: 'danger', text: 'Annulée', icon: 'close-circle-outline' },
}

const NOTIF_BY_STATUS: Partial<Record<OrderStatus, string>> = {
  preparing: 'Votre commande est en préparation!',
  ready: 'Votre commande est prête!',
  delivered: 'Votre commande a été livrée!',
}

@Component({
  selector: 'app-orders-management',
  templateUrl: './orders-management.page.html',
  styleUrls: ['./orders-management.page.scss'],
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
    IonButton,
    IonIcon,
    IonCard,
    IonSelect,
    IonSelectOption,
  ],
})
export class OrdersManagementPage implements OnInit {
  private readonly orderService = inject(OrderService)
  private readonly notificationService = inject(NotificationService)
  private readonly toastController = inject(ToastController)

  orders: Order[] = []
  filterStatus: 'all' | OrderStatus = 'all'
  isLoading = false
  isUpdating = false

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
      personOutline,
    })
  }

  ngOnInit(): void {
    void this.loadOrders()
  }

  get filteredOrders(): Order[] {
    if (this.filterStatus === 'all') return this.orders
    return this.orders.filter((o) => o.status === this.filterStatus)
  }

  async refreshOrders(): Promise<void> {
    await this.loadOrders()
  }

  async loadOrders(): Promise<void> {
    this.isLoading = true
    try {
      this.orders = await this.orderService.getAllOrders()
    } catch {
      this.orders = []
      await this.presentToast('Erreur lors du chargement des commandes', 'danger')
    } finally {
      this.isLoading = false
    }
  }

  async changeOrderStatus(order: Order, event: CustomEvent): Promise<void> {
    const newStatus = (event as any)?.detail?.value as OrderStatus | undefined
    if (!newStatus || !order.id) return
    if (this.isUpdating) return

    this.isUpdating = true
    try {
      await this.orderService.updateOrderStatus(order.id, newStatus)

      const message = NOTIF_BY_STATUS[newStatus]
      if (message) {
        await this.notificationService.sendLocalNotification('Campus Eats', message)
      }

      await this.loadOrders()
      await this.presentToast('Statut mis à jour avec succès!', 'success')
    } catch {
      await this.presentToast('Erreur lors de la mise à jour', 'danger')
    } finally {
      this.isUpdating = false
    }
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

  private async presentToast(message: string, color: ToastColor = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'top',
      color,
      buttons: [{ text: 'OK', role: 'cancel' }],
    })
    await toast.present()
  }
}
