import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import {
  IonButton,
  IonButtons,
  IonCard,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone'
import { Router } from '@angular/router'
import { addIcons } from 'ionicons'
import {
  cart,
  checkmarkCircle,
  closeCircle,
  logOut,
  pricetagOutline,
  receipt,
  refresh,
  restaurantOutline,
} from 'ionicons/icons'
import { AuthService } from '../../../services/auth.service'
import { MenuItem, MenuService } from '../../../services/menu.service'
import { OrderService } from '../../../services/order.service'
import { showInfoToast, showErrorToast } from '../../../utils'

@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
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
    IonFab,
    IonFabButton,
  ],
})
export class MenuPage implements OnInit {
  private readonly menuService = inject(MenuService)
  private readonly orderService = inject(OrderService)
  private readonly authService = inject(AuthService)
  private readonly router = inject(Router)
  private readonly toastController = inject(ToastController)
  private readonly cdr = inject(ChangeDetectorRef)

  menuItems: MenuItem[] = []
  cartItemCount = 0
  isLoading = false

  constructor() {
    addIcons({
      cart,
      logOut,
      refresh,
      receipt,
      pricetagOutline,
      checkmarkCircle,
      closeCircle,
      restaurantOutline,
    })
  }

  ngOnInit(): void {
    void this.bootstrap()
  }

  ionViewWillEnter(): void {
    this.updateCartCount()
  }

  async refreshMenu(): Promise<void> {
    await this.loadMenu()
  }

  async addToCart(item: MenuItem): Promise<void> {
    const id = item.id
    if (!id) {
      await showErrorToast(this.toastController, 'Erreur: Item sans ID')
      return
    }

    this.orderService.addToCart({ id, name: item.name, price: item.price })
    this.updateCartCount()
    await showInfoToast(this.toastController, `${item.name} ajouté au panier`)
  }

  goToCart(): void {
    void this.router.navigate(['/student/cart'])
  }

  goToOrders(): void {
    void this.router.navigate(['/student/orders'])
  }

  async logout(): Promise<void> {
    await this.authService.logout()
  }

  private async bootstrap(): Promise<void> {
    this.updateCartCount()
    await this.loadMenu()
  }

  private async loadMenu(): Promise<void> {
    this.isLoading = true
    try {
      this.menuItems = await this.menuService.getAvailableMenuItems()
      if (this.menuItems.length === 0) {
        console.log('Aucun menu item disponible')
      }
    } catch (error) {
      console.error('Erreur lors du chargement du menu:', error)
      await showErrorToast(this.toastController, 'Erreur lors du chargement du menu')
      this.menuItems = []
    } finally {
      this.isLoading = false
      this.cdr.detectChanges()
    }
  }

  private updateCartCount(): void {
    const cart = this.orderService.getCart()
    this.cartItemCount = cart.reduce((sum, x) => sum + x.quantity, 0)
    this.cdr.detectChanges()
  }
}
