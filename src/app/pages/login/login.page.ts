// src/app/pages/login/login.page.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonInput, IonButton, IonText } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonInput, IonButton, IonText]
})
export class LoginPage {
  // Variables pour stocker les données du formulaire
  email: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  /**
   * Fonction appelée lors de la soumission du formulaire de connexion
   */
  async login() {
    try {
      // Réinitialiser le message d'erreur
      this.errorMessage = '';
      
      // Vérifier que les champs ne sont pas vides
      if (!this.email || !this.password) {
        this.errorMessage = 'Veuillez remplir tous les champs';
        return;
      }

      // Appeler le service d'authentification
      await this.authService.login(this.email, this.password);
      
      // La redirection est gérée dans le service auth
    } catch (error: any) {
      // Gérer les erreurs de connexion
      console.error('Erreur de connexion:', error);
      
      // Afficher un message d'erreur approprié
      if (error.code === 'auth/user-not-found') {
        this.errorMessage = 'Aucun compte trouvé avec cet email';
      } else if (error.code === 'auth/wrong-password') {
        this.errorMessage = 'Mot de passe incorrect';
      } else if (error.code === 'auth/invalid-email') {
        this.errorMessage = 'Email invalide';
      } else {
        this.errorMessage = 'Erreur de connexion. Veuillez réessayer.';
      }
    }
  }

  /**
   * Naviguer vers la page d'inscription
   */
  goToRegister() {
    this.router.navigate(['/register']);
  }
}