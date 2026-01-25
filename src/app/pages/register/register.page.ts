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
import {
  checkmarkCircle,
  lockClosed,
  logIn,
  mail,
  person,
  personAdd,
  restaurant,
  school,
} from 'ionicons/icons'
import { AuthService } from '../../services/auth.service'
import { RegisterForm } from '../../types/forms.types'
import {
  validateRequired,
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  mapFirebaseAuthError,
  presentToast,
  delay,
} from '../../utils'

const DEFAULT_FORM: RegisterForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'student',
}

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [IonContent, CommonModule, FormsModule, IonInput, IonButton, IonIcon],
})
export class RegisterPage {
  private readonly authService = inject(AuthService)
  private readonly router = inject(Router)
  private readonly toastController = inject(ToastController)

  form: RegisterForm = { ...DEFAULT_FORM }
  isSubmitting = false

  constructor() {
    addIcons({
      restaurant,
      person,
      mail,
      lockClosed,
      personAdd,
      logIn,
      school,
      checkmarkCircle,
    })
  }

  async register(): Promise<void> {
    if (this.isSubmitting) return

    const nameValidation = validateRequired(this.form.name, 'Nom')
    if (!nameValidation.ok) {
      await presentToast(this.toastController, { message: nameValidation.message, color: 'warning' })
      return
    }

    const emailValidation = validateRequired(this.form.email, 'Email')
    if (!emailValidation.ok) {
      await presentToast(this.toastController, { message: emailValidation.message, color: 'warning' })
      return
    }

    if (!validateEmail(this.form.email)) {
      await presentToast(this.toastController, { message: 'Email invalide', color: 'warning' })
      return
    }

    const passwordValidation = validatePassword(this.form.password)
    if (!passwordValidation.ok) {
      await presentToast(this.toastController, { message: passwordValidation.message, color: 'warning' })
      return
    }

    const passwordMatchValidation = validatePasswordMatch(
      this.form.password,
      this.form.confirmPassword
    )
    if (!passwordMatchValidation.ok) {
      await presentToast(this.toastController, {
        message: passwordMatchValidation.message,
        color: 'warning',
      })
      return
    }

    this.isSubmitting = true
    try {
      await this.authService.register(
        this.form.email.trim(),
        this.form.password,
        this.form.role,
        this.form.name.trim()
      )

      await presentToast(this.toastController, {
        message: 'Inscription réussie! Redirection...',
        color: 'success',
      })
      await delay(1200)
      await this.router.navigate(['/login'])
      this.form = { ...DEFAULT_FORM }
    } catch (err: any) {
      await presentToast(this.toastController, {
        message: mapFirebaseAuthError(err),
        color: 'danger',
      })
    } finally {
      this.isSubmitting = false
    }
  }

  goToLogin(): void {
    void this.router.navigate(['/login'])
  }
}
