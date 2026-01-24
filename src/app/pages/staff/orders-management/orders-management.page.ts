// src/app/pages/staff/orders-management/orders-management.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonLabel, IonBadge, IonSelect, IonSelectOption } from '@ionic/angular/standalone';
import { OrderService, Order } from '../../../services/order.service';
import { addIcons } from 'ionicons';
import { refresh } from 'ionicons/icons';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-orders-management',
  templateUrl: './orders-management.page.html',
  styleUrls: ['./orders-management.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonBackButton, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonLabel, IonBadge, IonSelect, IonSelectOption]
})
export class OrdersManagementPage implements OnInit {
  // Liste de toutes les commandes
  orders: Order[] = [];
  
  // Filtre par statut
  filterStatus: string = 'all';

  constructor(
    private orderService: OrderService,
    private notificationService: NotificationService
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
   * Charger toutes les commandes
   */
  async loadOrders() {
    try {
      this.orders = await this.orderService.getAllOrders();
    } catch (error) {
      console.error('Erreur lors du chargement des commandes:', error);
    }
  }

  /**
   * Obtenir les commandes filtrées
   */
  get filteredOrders(): Order[] {
    if (this.filterStatus === 'all') {
      return this.orders;
    }
    // Filtrer selon le statut sélectionné
    return this.orders.filter(order => order.status === this.filterStatus);
  }

  /**
   * Changer le statut d'une commande
   * @param order - La commande à modifier
   * @param event - Événement contenant le nouveau statut
   */
  async changeOrderStatus(order: Order, event: any) {
    try {
      const newStatus = event.detail.value;
      
      if (!order.id) return;
      
      // Mettre à jour le statut
      await this.orderService.updateOrderStatus(order.id, newStatus);
      
      // Envoyer une notification (simulation)
      let notificationMessage = '';
      switch(newStatus) {
        case 'preparing':
          notificationMessage = 'Votre commande est en préparation!';
          break;
        case 'ready':
          notificationMessage = 'Votre commande est prête!';
          break;
        case 'delivered':
          notificationMessage = 'Votre commande a été livrée!';
          break;
      }
      if (notificationMessage) {
        await this.notificationService.sendLocalNotification('Campus Eats', notificationMessage);
      }

      // Recharger les commandes
      await this.loadOrders();

      alert('Statut mis à jour avec succès!');
      
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      alert('Erreur lors de la mise à jour');
    }
  }

  /**
   * Obtenir la couleur du badge selon le statut
   * @param status - Statut de la commande
   */
  getStatusColor(status: string): string {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'preparing':
        return 'primary';
      case 'ready':
        return 'success';
      case 'delivered':
        return 'medium';
      case 'cancelled':
        return 'danger';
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
   * Rafraîchir les commandes
   */
  async refreshOrders() {
    await this.loadOrders();
  }
}