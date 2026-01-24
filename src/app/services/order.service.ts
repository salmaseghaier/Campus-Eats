// src/app/services/order.service.ts
import { Injectable } from '@angular/core';
import { Firestore, collection, addDoc, getDocs, doc, updateDoc, query, where, orderBy } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

// Interface pour un item dans la commande
export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

// Interface pour une commande complète
export interface Order {
  id?: string;
  userId: string;
  userEmail: string;
  items: OrderItem[];
  totalPrice: number;
  status: 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  createdAt: Date;
  updatedAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  // Panier temporaire stocké en mémoire
  private cart: OrderItem[] = [];

  constructor(
    private firestore: Firestore,
    private auth: Auth
  ) {}

  /**
   * Ajouter un item au panier
   * @param item - Item du menu à ajouter
   */
  addToCart(item: any) {
    // Vérifier si l'item existe déjà dans le panier
    const existingItem = this.cart.find(cartItem => cartItem.menuItemId === item.id);
    
    if (existingItem) {
      // Si l'item existe, augmenter la quantité
      existingItem.quantity++;
    } else {
      // Sinon, ajouter un nouvel item
      this.cart.push({
        menuItemId: item.id!,
        name: item.name,
        price: item.price,
        quantity: 1
      });
    }
  }

  /**
   * Retirer un item du panier
   * @param menuItemId - ID de l'item à retirer
   */
  removeFromCart(menuItemId: string) {
    this.cart = this.cart.filter(item => item.menuItemId !== menuItemId);
  }

  /**
   * Mettre à jour la quantité d'un item
   * @param menuItemId - ID de l'item
   * @param quantity - Nouvelle quantité
   */
  updateQuantity(menuItemId: string, quantity: number) {
    const item = this.cart.find(cartItem => cartItem.menuItemId === menuItemId);
    if (item) {
      if (quantity <= 0) {
        // Si quantité = 0, retirer l'item
        this.removeFromCart(menuItemId);
      } else {
        item.quantity = quantity;
      }
    }
  }

  /**
   * Obtenir le contenu du panier
   */
  getCart(): OrderItem[] {
    return this.cart;
  }

  /**
   * Calculer le prix total du panier
   */
  getCartTotal(): number {
    return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  /**
   * Vider le panier
   */
  clearCart() {
    this.cart = [];
  }

  /**
   * Passer une commande
   */
  async placeOrder() {
    try {
      const currentUser = this.auth.currentUser;
      if (!currentUser) {
        throw new Error('Utilisateur non connecté');
      }

      if (this.cart.length === 0) {
        throw new Error('Le panier est vide');
      }

      // Créer l'objet commande
      const order: Order = {
        userId: currentUser.uid,
        userEmail: currentUser.email || '',
        items: [...this.cart],
        totalPrice: this.getCartTotal(),
        status: 'pending',
        createdAt: new Date()
      };

      // Sauvegarder dans Firestore
      const ordersCollection = collection(this.firestore, 'orders');
      const docRef = await addDoc(ordersCollection, order);

      // Vider le panier après commande réussie
      this.clearCart();

      return docRef.id;
    } catch (error) {
      console.error('Erreur lors de la commande:', error);
      throw error;
    }
  }

  /**
   * Récupérer les commandes d'un utilisateur spécifique
   * @param userId - ID de l'utilisateur
   */
  async getUserOrders(userId: string): Promise<Order[]> {
    try {
      const ordersCollection = collection(this.firestore, 'orders');
      const q = query(
        ordersCollection, 
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Order));
    } catch (error) {
      console.error('Erreur lors de la récupération des commandes:', error);
      return [];
    }
  }

  /**
   * Récupérer toutes les commandes (pour le staff)
   */
  async getAllOrders(): Promise<Order[]> {
    try {
      const ordersCollection = collection(this.firestore, 'orders');
      const q = query(ordersCollection, orderBy('createdAt', 'desc'));
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Order));
    } catch (error) {
      console.error('Erreur:', error);
      return [];
    }
  }

  /**
   * Mettre à jour le statut d'une commande
   * @param orderId - ID de la commande
   * @param status - Nouveau statut
   */
  async updateOrderStatus(orderId: string, status: Order['status']) {
    try {
      const orderDoc = doc(this.firestore, `orders/${orderId}`);
      await updateDoc(orderDoc, {
        status: status,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      throw error;
    }
  }
}