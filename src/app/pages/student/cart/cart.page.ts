// src/app/pages/student/cart/cart.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonList, IonItem, IonLabel, IonButton, IonIcon, IonCard, IonCardContent, IonText } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { OrderService, OrderItem } from '../../../services/order.service';
import { addIcons } from 'ionicons';
import { add, remove, trash } from 'ionicons/icons';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonBackButton, IonList, IonItem, IonLabel, IonButton, IonIcon, IonCard, IonCardContent, IonText]
})
export class CartPage implements OnInit {
  // Items dans le panier
  cartItems: OrderItem[] = [];
  // Prix total
  totalPrice: number = 0;

  constructor(
    private orderService: OrderService,
    private router: Router
  ) {
    // Enregistrer les icônes
    addIcons({ add, remove, trash });
  }

  /**
   * Initialisation: charger le panier
   */
  ngOnInit() {
    this.loadCart();
  }

  /**
   * Charger le contenu du panier
   */
  loadCart() {
    this.cartItems = this.orderService.getCart();
    this.totalPrice = this.orderService.getCartTotal();
  }

  /**
   * Augmenter la quantité d'un item
   * @param item - L'item à modifier
   */
  increaseQuantity(item: OrderItem) {
    this.orderService.updateQuantity(item.menuItemId, item.quantity + 1);
    this.loadCart(); // Recharger pour mettre à jour l'affichage
  }

  /**
   * Diminuer la quantité d'un item
   * @param item - L'item à modifier
   */
  decreaseQuantity(item: OrderItem) {
    if (item.quantity > 1) {
      this.orderService.updateQuantity(item.menuItemId, item.quantity - 1);
    } else {
      // Si quantité = 1, retirer l'item
      this.removeItem(item);
    }
    this.loadCart();
  }

  /**
   * Retirer un item du panier
   * @param item - L'item à retirer
   */
  removeItem(item: OrderItem) {
    this.orderService.removeFromCart(item.menuItemId);
    this.loadCart();
  }

  /**
   * Passer la commande
   */
  async placeOrder() {
    try {
      if (this.cartItems.length === 0) {
        alert('Votre panier est vide!');
        return;
      }

      // Confirmer la commande
      const confirmed = confirm(`Confirmer la commande de ${this.totalPrice.toFixed(2)} DT?`);
      
      if (confirmed) {
        // Envoyer la commande
        await this.orderService.placeOrder();
        
        alert('Commande passée avec succès!');
        
        // Rediriger vers les commandes
        this.router.navigate(['/student/orders']);
      }
    } catch (error) {
      console.error('Erreur lors de la commande:', error);
      alert('Erreur lors de la commande');
    }
  }

  /**
   * Retour au menu
   */
  goBack() {
    this.router.navigate(['/student/menu']);
  }
}