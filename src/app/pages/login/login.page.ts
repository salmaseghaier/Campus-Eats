import { Component, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  ToastController,
} from '@ionic/angular/standalone'
import { Router } from '@angular/router'
import { addIcons } from 'ionicons'
import { lockClosed, logIn, mail, personAdd, restaurant } from 'ionicons/icons'
import { AuthService } from '../../services/auth.service'
import { LoginForm } from '../../types/forms.types'
import {
  validateRequired,
  validateEmail,
  mapFirebaseAuthError,
  presentToast,
} from '../../utils'

const DEFAULT_FORM: LoginForm = {
  email: '',
  password: '',
}

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonContent, CommonModule, FormsModule, IonInput, IonButton, IonIcon],
})
export class LoginPage {
  
  private readonly authService = inject(AuthService)
  private readonly router = inject(Router)
  private readonly toastController = inject(ToastController)

  form: LoginForm = { ...DEFAULT_FORM }
  isSubmitting = false

  constructor() {
    addIcons({ restaurant, mail, lockClosed, logIn, personAdd })
  }

  async login(): Promise<void> {
    if (this.isSubmitting) return

    const emailValidation = validateRequired(this.form.email, 'Email')
    if (!emailValidation.ok) {
      await presentToast(this.toastController, { message: emailValidation.message, color: 'warning' })
      return
    }

    if (!validateEmail(this.form.email)) {
      await presentToast(this.toastController, { message: 'Email invalide', color: 'warning' })
      return
    }

    const passwordValidation = validateRequired(this.form.password, 'Mot de passe')
    if (!passwordValidation.ok) {
      await presentToast(this.toastController, { message: passwordValidation.message, color: 'warning' })
      return
    }

    this.isSubmitting = true
    try {
      await this.authService.login(this.form.email.trim(), this.form.password)
      await presentToast(this.toastController, { message: 'Connexion réussie!', color: 'success' })
    } catch (err: any) {
      await presentToast(this.toastController, { message: mapFirebaseAuthError(err), color: 'danger' })
    } finally {
      this.isSubmitting = false
    }
  }

  goToRegister(): void {
    void this.router.navigate(['/register'])
  }
}
