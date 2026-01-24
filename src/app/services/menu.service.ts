// src/app/services/menu.service.ts
import { Injectable } from '@angular/core';
import { Firestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

// Interface pour définir la structure d'un item du menu
export interface MenuItem {
  id?: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  available: boolean;
  createdAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  
  constructor(private firestore: Firestore) {}

  /**
   * Ajouter un nouvel item au menu
   * @param item - L'item à ajouter
   */
  async addMenuItem(item: MenuItem) {
    try {
      const menuCollection = collection(this.firestore, 'menu');
      const docRef = await addDoc(menuCollection, {
        ...item,
        createdAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'item:', error);
      throw error;
    }
  }

  /**
   * Récupérer tous les items du menu
   */
  async getMenuItems(): Promise<MenuItem[]> {
    try {
      const menuCollection = collection(this.firestore, 'menu');
      const q = query(menuCollection, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      // Mapper les documents Firestore en objets MenuItem
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as MenuItem));
    } catch (error) {
      console.error('Erreur lors de la récupération du menu:', error);
      return [];
    }
  }

  /**
   * Récupérer uniquement les items disponibles
   */
  async getAvailableMenuItems(): Promise<MenuItem[]> {
    try {
      const allItems = await this.getMenuItems();
      // Filtrer pour ne garder que les items disponibles
      return allItems.filter(item => item.available);
    } catch (error) {
      console.error('Erreur:', error);
      return [];
    }
  }

  /**
   * Mettre à jour un item du menu
   * @param id - ID de l'item
   * @param item - Nouvelles données
   */
  async updateMenuItem(id: string, item: Partial<MenuItem>) {
    try {
      const itemDoc = doc(this.firestore, `menu/${id}`);
      await updateDoc(itemDoc, item);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      throw error;
    }
  }

  /**
   * Supprimer un item du menu
   * @param id - ID de l'item à supprimer
   */
  async deleteMenuItem(id: string) {
    try {
      const itemDoc = doc(this.firestore, `menu/${id}`);
      await deleteDoc(itemDoc);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      throw error;
    }
  }
}