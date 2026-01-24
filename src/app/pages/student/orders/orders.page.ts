// src/app/pages/student/orders/orders.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonLabel, IonBadge, IonButton, IonIcon } from '@ionic/angular/standalone';
import { OrderService, Order } from '../../../services/order.service';
import { AuthService } from '../../../services/auth.service';
import { addIcons } from 'ionicons';
import { refresh } from 'ionicons/icons';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonBackButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonLabel, IonBadge, IonButton, IonIcon]
})
export class OrdersPage implements OnInit {
  // Liste des commandes de l'utilisateur
  orders: Order[] = [];

  constructor(
    private orderService: OrderService,
    private authService: AuthService
  ) {
    // Enregistrer l'icône
    addIcons({ refresh });
  }

  /**
   * Initialisation: charger les commandes
   */
  ngOnInit() {
    this.loadOrders();
  }

  /**
   * Charger les commandes de l'utilisateur connecté
   */
  async loadOrders() {
    try {
      const currentUser = this.authService.getCurrentUser();
      
      if (currentUser) {
        // Récupérer les commandes de cet utilisateur
        this.orders = await this.orderService.getUserOrders(currentUser.uid);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des commandes:', error);
    }
  }

  /**
   * Obtenir la couleur du badge selon le statut
   * @param status - Statut de la commande
   */
  getStatusColor(status: string): string {
    // Retourner une couleur Ionic selon le statut
    switch (status) {
      case 'pending':
        return 'warning'; // Orange
      case 'preparing':
        return 'primary'; // Bleu
      case 'ready':
        return 'success'; // Vert
      case 'delivered':
        return 'medium'; // Gris
      case 'cancelled':
        return 'danger'; // Rouge
      default:
        return 'medium';
    }
  }

  /**
   * Obtenir le texte du statut en français
   * @param status - Statut de la commande
   */
  getStatusText(status: string): string {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'preparing':
        return 'En préparation';
      case 'ready':
        return 'Prête';
      case 'delivered':
        return 'Livrée';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  }

  /**
   * Rafraîchir la liste des commandes
   */
  async refreshOrders() {
    await this.loadOrders();
  }
}