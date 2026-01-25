import { Component, OnInit, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone'
import { addIcons } from 'ionicons'
import {
  add,
  cashOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  close,
  closeCircle,
  create,
  documentTextOutline,
  pricetagOutline,
  refresh,
  restaurant,
  restaurantOutline,
  trash,
} from 'ionicons/icons'
import { MenuItem, MenuService } from '../../../services/menu.service'
import { ToastColor } from '../../../types/common.types'
import { MenuForm } from '../../../types/forms.types'

const DEFAULT_FORM: MenuForm = {
  name: '',
  description: '',
  price: 0,
  category: 'Plat Principal',
  available: true,
}

@Component({
  selector: 'app-manage-menu',
  templateUrl: './manage-menu.page.html',
  styleUrls: ['./manage-menu.page.scss'],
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
    IonButton,
    IonIcon,
    IonCard,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonToggle,
  ],
})
export class ManageMenuPage implements OnInit {
  private readonly menuService = inject(MenuService)
  private readonly toastController = inject(ToastController)
  private readonly alertController = inject(AlertController)

  menuItems: MenuItem[] = []
  form: MenuForm = { ...DEFAULT_FORM }

  isEditing = false
  editingItemId: string | null = null

  isLoading = false
  isSaving = false

  constructor() {
    addIcons({
      add,
      create,
      trash,
      refresh,
      restaurantOutline,
      documentTextOutline,
      cashOutline,
      checkmarkCircleOutline,
      close,
      restaurant,
      pricetagOutline,
      checkmarkCircle,
      closeCircle,
    })
  }

  ngOnInit(): void {
    void this.loadMenu()
  }

  async refreshMenu(): Promise<void> {
    await this.loadMenu()
  }

  async loadMenu(): Promise<void> {
    this.isLoading = true
    try {
      this.menuItems = await this.menuService.getMenuItems()
    } catch (error) {
      console.error('Load menu error:', error)
      this.menuItems = []
      await this.presentToast('Erreur lors du chargement du menu', 'danger')
    } finally {
      this.isLoading = false
    }
  }

  editItem(item: MenuItem): void {
    if (!item.id) return
    this.isEditing = true
    this.editingItemId = item.id
    this.form = this.toForm(item)
  }

  async submit(): Promise<void> {
    if (this.isSaving) return
    if (!this.isFormValid()) {
      await this.presentToast('Veuillez remplir tous les champs correctement', 'warning')
      return
    }

    this.isSaving = true
    try {
      if (this.isEditing && this.editingItemId) {
        await this.menuService.updateMenuItem(this.editingItemId, this.toPatch())
        await this.presentToast('Item mis à jour avec succès!', 'success')
      } else {
        await this.menuService.addMenuItem(this.toCreatePayload())
        await this.presentToast('Item ajouté avec succès!', 'success')
      }

      this.resetForm()
      await this.loadMenu()
    } catch (error) {
      console.error('Menu operation error:', error)
      await this.presentToast(
        this.isEditing ? 'Erreur lors de la mise à jour' : "Erreur lors de l'ajout de l'item",
        'danger'
      )
    } finally {
      this.isSaving = false
    }
  }

  async deleteItem(id: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Supprimer cet item',
      message: 'Êtes-vous sûr de vouloir supprimer cet item du menu ?',
      buttons: [
        { text: 'Annuler', role: 'cancel', cssClass: 'alert-button-cancel' },
        {
          text: 'Supprimer',
          role: 'confirm',
          cssClass: 'alert-button-danger',
          handler: async () => {
            await this.confirmDelete(id)
          },
        },
      ],
    })

    await alert.present()
  }

  async toggleAvailability(item: MenuItem): Promise<void> {
    if (!item.id) return
    try {
      await this.menuService.updateMenuItem(item.id, { available: !item.available })
      await this.loadMenu()
    } catch {
      await this.presentToast("Erreur lors de la mise à jour de disponibilité", 'danger')
    }
  }

  resetForm(): void {
    this.form = { ...DEFAULT_FORM }
    this.isEditing = false
    this.editingItemId = null
  }

  private async confirmDelete(id: string): Promise<void> {
    try {
      await this.menuService.deleteMenuItem(id)
      await this.presentToast('Item supprimé avec succès!', 'success')
      await this.loadMenu()
    } catch {
      await this.presentToast('Erreur lors de la suppression', 'danger')
    }
  }

  private isFormValid(): boolean {
    const nameOk = this.form.name.trim().length > 0
    const descOk = this.form.description.trim().length > 0
    const priceNum = Number(this.form.price)
    const priceOk = Number.isFinite(priceNum) && priceNum > 0
    const categoryOk = this.form.category.trim().length > 0
    return nameOk && descOk && priceOk && categoryOk
  }

  private toCreatePayload(): Omit<MenuItem, 'id' | 'createdAt'> {
    const payload: Omit<MenuItem, 'id' | 'createdAt'> = {
      name: this.form.name.trim(),
      description: this.form.description.trim(),
      price: Number(this.form.price),
      category: this.form.category,
      available: this.form.available,
    }
    
    // Only include imageUrl if it has a value (Firestore rejects undefined)
    const imageUrl = this.form.imageUrl?.trim()
    if (imageUrl) {
      payload.imageUrl = imageUrl
    }
    
    return payload
  }

  private toPatch(): Partial<Omit<MenuItem, 'id' | 'createdAt'>> {
    return this.toCreatePayload()
  }

  private toForm(item: MenuItem): MenuForm {
    return {
      name: item.name ?? '',
      description: item.description ?? '',
      price: item.price ?? 0,
      category: item.category ?? DEFAULT_FORM.category,
      imageUrl: item.imageUrl,
      available: item.available ?? true,
    }
  }

  private async presentToast(message: string, color: ToastColor = 'success'): Promise<void> {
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
