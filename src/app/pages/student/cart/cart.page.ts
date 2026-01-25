import { Component, OnInit, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone'
import { Router } from '@angular/router'
import { addIcons } from 'ionicons'
import { add, remove, trash } from 'ionicons/icons'
import { OrderItem, OrderService } from '../../../services/order.service'
import { ToastColor } from '../../../types/common.types'

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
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
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonText,
  ],
})
export class CartPage implements OnInit {
  private readonly orderService = inject(OrderService)
  private readonly router = inject(Router)
  private readonly toastController = inject(ToastController)
  private readonly alertController = inject(AlertController)

  cartItems: OrderItem[] = []
  totalPrice = 0
  isPlacingOrder = false

  constructor() {
    addIcons({ add, remove, trash })
  }

  ngOnInit(): void {
    this.syncCart()
  }

  ionViewWillEnter(): void {
    this.syncCart()
  }

  increaseQuantity(item: OrderItem): void {
    this.orderService.updateQuantity(item.menuItemId, item.quantity + 1)
    this.syncCart()
  }

  async decreaseQuantity(item: OrderItem): Promise<void> {
    if (item.quantity > 1) {
      this.orderService.updateQuantity(item.menuItemId, item.quantity - 1)
      this.syncCart()
      return
    }
    await this.removeItem(item)
  }

  async removeItem(item: OrderItem): Promise<void> {
    this.orderService.removeFromCart(item.menuItemId)
    this.syncCart()
    await this.presentToast(`${item.name} retiré du panier`, 'success')
  }

  async placeOrder(): Promise<void> {
    if (this.cartItems.length === 0) {
      await this.presentToast('Votre panier est vide!', 'warning')
      return
    }

    const alert = await this.alertController.create({
      header: 'Confirmer la commande',
      message: `Voulez-vous confirmer cette commande de <strong>${this.totalPrice.toFixed(2)} DT</strong> ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel', cssClass: 'alert-button-cancel' },
        {
          text: 'Confirmer',
          role: 'confirm',
          cssClass: 'alert-button-confirm',
          handler: async () => {
            await this.confirmPlaceOrder()
          },
        },
      ],
    })

    await alert.present()
  }

  goBack(): void {
    void this.router.navigate(['/student/menu'])
  }

  private syncCart(): void {
    this.cartItems = [...this.orderService.getCart()]
    this.totalPrice = this.orderService.getCartTotal()
  }

  private async confirmPlaceOrder(): Promise<void> {
    if (this.isPlacingOrder) return
    this.isPlacingOrder = true

    try {
      await this.orderService.placeOrder()
      this.syncCart()
      await this.presentToast('Commande passée avec succès!', 'success')
      await this.router.navigate(['/student/orders'])
    } catch {
      await this.presentToast('Erreur lors de la commande', 'danger')
    } finally {
      this.isPlacingOrder = false
    }
  }

  private async presentToast(
    message: string,
    color: ToastColor = 'success'
  ): Promise<void> {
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
