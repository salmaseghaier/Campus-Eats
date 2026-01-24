// src/app/services/notification.service.ts
import { Injectable } from '@angular/core';
import { PushNotifications } from '@capacitor/push-notifications';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor() {}

  /**
   * Initialiser les notifications push
   * Cette fonction demande la permission et configure les listeners
   */
  async initPushNotifications() {
    try {
      // Demander la permission pour les notifications
      const permStatus = await PushNotifications.requestPermissions();
      
      if (permStatus.receive === 'granted') {
        // Enregistrer l'appareil pour recevoir les notifications
        await PushNotifications.register();
        
        console.log('Notifications activées');
      } else {
        console.log('Permission refusée pour les notifications');
      }

      // Listener: quand le token de notification est reçu
      PushNotifications.addListener('registration', (token) => {
        console.log('Token de notification:', token.value);
        // Dans une vraie app, vous enverriez ce token à votre backend
      });

      // Listener: erreur d'enregistrement
      PushNotifications.addListener('registrationError', (error) => {
        console.error('Erreur d\'enregistrement:', error);
      });

      // Listener: notification reçue quand l'app est ouverte
      PushNotifications.addListener('pushNotificationReceived', (notification) => {
        console.log('Notification reçue:', notification);
        alert(`Nouvelle notification: ${notification.title}`);
      });

      // Listener: notification cliquée
      PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
        console.log('Notification cliquée:', action);
      });

    } catch (error) {
      console.error('Erreur lors de l\'initialisation des notifications:', error);
    }
  }

  /**
   * Envoyer une notification locale (simulation)
   * @param title - Titre de la notification
   * @param body - Corps de la notification
   */
  async sendLocalNotification(title: string, body: string) {
    // Note: Pour les notifications locales, utilisez @capacitor/local-notifications
    // Ici, c'est juste pour la démo
    console.log(`Notification envoyée: ${title} - ${body}`);
  }
}