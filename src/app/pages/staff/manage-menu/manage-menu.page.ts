// src/app/pages/staff/manage-menu/manage-menu.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonInput, IonTextarea, IonSelect, IonSelectOption, IonToggle, IonList } from '@ionic/angular/standalone';
import { MenuService, MenuItem } from '../../../services/menu.service';
import { addIcons } from 'ionicons';
import { add, create, trash, refresh } from 'ionicons/icons';

@Component({
  selector: 'app-manage-menu',
  templateUrl: './manage-menu.page.html',
  styleUrls: ['./manage-menu.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonBackButton, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonInput, IonTextarea, IonSelect, IonSelectOption, IonToggle, IonList]
})
export class ManageMenuPage implements OnInit {
  // Liste des items du menu
  menuItems: MenuItem[] = [];
  
  // Formulaire pour nouvel item
  newItem: MenuItem = {
    name: '',
    description: '',
    price: 0,
    category: 'Plat Principal',
    available: true
  };
  
  // Mode édition
  isEditing: boolean = false;
  editingItemId: string | null = null;

  constructor(private menuService: MenuService) {
    // Enregistrer les icônes
    addIcons({ add, create, trash, refresh });
  }

  /**
   * Initialisation: charger le menu
   */
  ngOnInit() {
    this.loadMenu();
  }

  /**
   * Charger tous les items du menu
   */
  async loadMenu() {
    try {
      this.menuItems = await this.menuService.getMenuItems();
    } catch (error) {
      console.error('Erreur lors du chargement du menu:', error);
    }
  }

  /**
   * Ajouter un nouvel item au menu
   */
  async addItem() {
    try {
      // Validation des champs
      if (!this.newItem.name || !this.newItem.description || this.newItem.price <= 0) {
        alert('Veuillez remplir tous les champs correctement');
        return;
      }

      // Ajouter l'item
      await this.menuService.addMenuItem(this.newItem);
      
      alert('Item ajouté avec succès!');
      
      // Réinitialiser le formulaire
      this.resetForm();
      
      // Recharger le menu
      await this.loadMenu();
      
    } catch (error) {
      console.error('Erreur lors de l\'ajout:', error);
      alert('Erreur lors de l\'ajout de l\'item');
    }
  }

  /**
   * Préparer l'édition d'un item
   * @param item - L'item à éditer
   */
  editItem(item: MenuItem) {
    // Activer le mode édition
    this.isEditing = true;
    this.editingItemId = item.id || null;
    
    // Remplir le formulaire avec les données existantes
    this.newItem = { ...item };
  }

  /**
   * Mettre à jour un item existant
   */
  async updateItem() {
    try {
      if (!this.editingItemId) return;
      
      // Validation
      if (!this.newItem.name || !this.newItem.description || this.newItem.price <= 0) {
        alert('Veuillez remplir tous les champs correctement');
        return;
      }

      // Mettre à jour l'item
      await this.menuService.updateMenuItem(this.editingItemId, this.newItem);
      
      alert('Item mis à jour avec succès!');
      
      // Réinitialiser
      this.resetForm();
      await this.loadMenu();
      
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      alert('Erreur lors de la mise à jour');
    }
  }

  /**
   * Supprimer un item du menu
   * @param id - ID de l'item à supprimer
   */
  async deleteItem(id: string) {
    try {
      // Confirmer la suppression
      const confirmed = confirm('Êtes-vous sûr de vouloir supprimer cet item?');
      
      if (confirmed) {
        await this.menuService.deleteMenuItem(id);
        alert('Item supprimé avec succès!');
        await this.loadMenu();
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression');
    }
  }

  /**
   * Basculer la disponibilité d'un item
   * @param item - L'item à modifier
   */
  async toggleAvailability(item: MenuItem) {
    try {
      if (!item.id) return;
      
      // Inverser la disponibilité
      await this.menuService.updateMenuItem(item.id, {
        available: !item.available
      });
      
      // Recharger le menu
      await this.loadMenu();
      
    } catch (error) {
      console.error('Erreur:', error);
    }
  }

  /**
   * Réinitialiser le formulaire
   */
  resetForm() {
    this.newItem = {
      name: '',
      description: '',
      price: 0,
      category: 'Plat Principal',
      available: true
    };
    this.isEditing = false;
    this.editingItemId = null;
  }

  /**
   * Rafraîchir le menu
   */
  async refreshMenu() {
    await this.loadMenu();
  }
}