// src/app/pages/register/register.page.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonBackButton, IonButtons } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonBackButton, IonButtons]
})
export class RegisterPage {
  // Variables pour le formulaire d'inscription
  name: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  role: string = 'student'; // Par défaut: étudiant
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  /**
   * Fonction d'inscription
   */
  async register() {
    try {
      // Réinitialiser les messages
      this.errorMessage = '';
      this.successMessage = '';

      // Validation des champs
      if (!this.name || !this.email || !this.password || !this.confirmPassword) {
        this.errorMessage = 'Veuillez remplir tous les champs';
        return;
      }

      // Vérifier que les mots de passe correspondent
      if (this.password !== this.confirmPassword) {
        this.errorMessage = 'Les mots de passe ne correspondent pas';
        return;
      }

      // Vérifier la longueur du mot de passe
      if (this.password.length < 6) {
        this.errorMessage = 'Le mot de passe doit contenir au moins 6 caractères';
        return;
      }

      // Appeler le service d'inscription
      await this.authService.register(this.email, this.password, this.role, this.name);
      
      // Afficher message de succès
      this.successMessage = 'Inscription réussie! Redirection...';
      
      // Rediriger après 1 seconde
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 1000);

    } catch (error: any) {
      console.error('Erreur d\'inscription:', error);
      
      // Gérer les erreurs
      if (error.code === 'auth/email-already-in-use') {
        this.errorMessage = 'Cet email est déjà utilisé';
      } else if (error.code === 'auth/invalid-email') {
        this.errorMessage = 'Email invalide';
      } else if (error.code === 'auth/weak-password') {
        this.errorMessage = 'Mot de passe trop faible';
      } else {
        this.errorMessage = 'Erreur lors de l\'inscription';
      }
    }
  }

  /**
   * Retour à la page de connexion
   */
  goToLogin() {
    this.router.navigate(['/login']);
  }
}