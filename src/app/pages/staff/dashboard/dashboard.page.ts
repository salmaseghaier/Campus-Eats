// src/app/pages/staff/dashboard/dashboard.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonGrid, IonRow, IonCol } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { OrderService, Order } from '../../../services/order.service';
import { MenuService } from '../../../services/menu.service';
import { addIcons } from 'ionicons';
import { logOut, fastFood, receipt } from 'ionicons/icons';
import { Timestamp } from 'firebase/firestore';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonGrid, IonRow, IonCol]
})
export class DashboardPage implements OnInit {
  // Statistiques
  totalOrders: number = 0;
  pendingOrders: number = 0;
  menuItemsCount: number = 0;
  todayRevenue: number = 0;

  constructor(
    private authService: AuthService,
    private orderService: OrderService,
    private menuService: MenuService,
    private router: Router
  ) {
    // Enregistrer les icônes
    addIcons({ logOut, fastFood, receipt });
  }

  /**
   * Initialisation: charger les statistiques
   */
  ngOnInit() {
    this.loadStats();
  }

  /**
   * Charger les statistiques du dashboard
   */
  async loadStats() {
    try {
      // Récupérer toutes les commandes
      const orders = await this.orderService.getAllOrders();
      this.totalOrders = orders.length;
      
      // Compter les commandes en attente
      this.pendingOrders = orders.filter(o => o.status === 'pending').length;
      
      // Calculer le revenu du jour
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      this.todayRevenue = orders
        .filter(o => {
          const orderDate = o.createdAt instanceof Date ? o.createdAt : (o.createdAt as Timestamp).toDate();
          orderDate.setHours(0, 0, 0, 0);
          return orderDate.getTime() === today.getTime();
        })
        .reduce((sum, o) => sum + o.totalPrice, 0);
      
      // Récupérer le nombre d'items du menu
      const menuItems = await this.menuService.getMenuItems();
      this.menuItemsCount = menuItems.length;
      
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error);
    }
  }

  /**
   * Naviguer vers la gestion du menu
   */
  goToManageMenu() {
    this.router.navigate(['/staff/manage-menu']);
  }

  /**
   * Naviguer vers la gestion des commandes
   */
  goToOrdersManagement() {
    this.router.navigate(['/staff/orders-management']);
  }

  /**
   * Déconnexion
   */
  async logout() {
    await this.authService.logout();
  }
}