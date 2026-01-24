// src/app/pages/student/menu/menu.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonBadge, IonGrid, IonRow, IonCol, IonFab, IonFabButton } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { MenuService, MenuItem } from '../../../services/menu.service';
import { OrderService } from '../../../services/order.service';
import { AuthService } from '../../../services/auth.service';
import { addIcons } from 'ionicons';
import { cart, logOut, refresh } from 'ionicons/icons';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonBadge, IonGrid, IonRow, IonCol, IonFab, IonFabButton]
})
export class MenuPage implements OnInit {
  // Liste des items du menu
  menuItems: MenuItem[] = [];
  // Nombre d'items dans le panier
  cartItemCount: number = 0;

  constructor(
    private menuService: MenuService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router
  ) {
    // Enregistrer les icônes utilisées
    addIcons({ cart, logOut, refresh });
  }

  /**
   * Initialisation: charger le menu au démarrage
   */
  ngOnInit() {
    this.loadMenu();
    this.updateCartCount();
  }

  /**
   * Charger les items du menu depuis Firebase
   */
  async loadMenu() {
    try {
      // Récupérer uniquement les items disponibles
      this.menuItems = await this.menuService.getAvailableMenuItems();
    } catch (error) {
      console.error('Erreur lors du chargement du menu:', error);
    }
  }

  /**
   * Ajouter un item au panier
   * @param item - L'item à ajouter
   */
  addToCart(item: MenuItem) {
    // Appeler le service pour ajouter au panier
    this.orderService.addToCart(item);
    
    // Mettre à jour le compteur du panier
    this.updateCartCount();
    
    // Afficher un feedback visuel (optionnel)
    console.log(`${item.name} ajouté au panier`);
  }

  /**
   * Mettre à jour le nombre d'items dans le panier
   */
  updateCartCount() {
    const cart = this.orderService.getCart();
    // Calculer le nombre total d'items (somme des quantités)
    this.cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);
  }

  /**
   * Naviguer vers la page du panier
   */
  goToCart() {
    this.router.navigate(['/student/cart']);
  }

  /**
   * Naviguer vers la page des commandes
   */
  goToOrders() {
    this.router.navigate(['/student/orders']);
  }

  /**
   * Déconnexion
   */
  async logout() {
    await this.authService.logout();
  }

  /**
   * Rafraîchir le menu
   */
  async refreshMenu() {
    await this.loadMenu();
  }
}