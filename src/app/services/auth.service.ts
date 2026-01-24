// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, user } from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Observable pour suivre l'état de connexion de l'utilisateur
  user$ = user(this.auth);
  
  constructor(
    private auth: Auth,
    private firestore: Firestore,
    private router: Router
  ) {}

  /**
   * Inscription d'un nouvel utilisateur
   * @param email - Email de l'utilisateur
   * @param password - Mot de passe
   * @param role - Rôle (student ou staff)
   * @param name - Nom de l'utilisateur
   */
  async register(email: string, password: string, role: string, name: string) {
    try {
      // Créer l'utilisateur dans Firebase Auth
      const credential = await createUserWithEmailAndPassword(this.auth, email, password);
      
      // Sauvegarder les informations supplémentaires dans Firestore
      const userDocRef = doc(this.firestore, `users/${credential.user.uid}`);
      await setDoc(userDocRef, {
        email: email,
        role: role, // 'student' ou 'staff'
        name: name,
        createdAt: new Date()
      });
      
      return credential;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Connexion d'un utilisateur existant
   * @param email - Email
   * @param password - Mot de passe
   */
  async login(email: string, password: string) {
    try {
      const credential = await signInWithEmailAndPassword(this.auth, email, password);
      
      // Récupérer le rôle de l'utilisateur depuis Firestore
      const userDoc = await this.getUserRole(credential.user.uid);
      
      // Rediriger selon le rôle
      if (userDoc?.['role'] === 'staff') {
        this.router.navigate(['/staff/dashboard']);
      } else {
        this.router.navigate(['/student/menu']);
      }
      
      return credential;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Récupérer le rôle de l'utilisateur depuis Firestore
   * @param uid - ID de l'utilisateur
   */
  async getUserRole(uid: string) {
    try {
      const userDocRef = doc(this.firestore, `users/${uid}`);
      const userSnapshot = await getDoc(userDocRef);
      
      if (userSnapshot.exists()) {
        return userSnapshot.data();
      }
      return null;
    } catch (error) {
      console.error('Erreur lors de la récupération du rôle:', error);
      return null;
    }
  }

  /**
   * Déconnexion de l'utilisateur
   */
  async logout() {
    try {
      await signOut(this.auth);
      this.router.navigate(['/login']);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtenir l'utilisateur actuellement connecté
   */
  getCurrentUser() {
    return this.auth.currentUser;
  }
}