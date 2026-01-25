import { Injectable, NgZone } from '@angular/core'
import { Capacitor } from '@capacitor/core'
import { PushNotifications, Token } from '@capacitor/push-notifications'
import { BehaviorSubject, Observable } from 'rxjs'
import { PushInitState, PushEvent } from '../types/notification.types'

export { PushInitState, PushEvent } from '../types/notification.types'

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private initialized = false

  private readonly state$ = new BehaviorSubject<PushInitState>({ status: 'idle' })
  private readonly events$ = new BehaviorSubject<PushEvent | null>(null)

  constructor(private readonly zone: NgZone) {}

  getState(): Observable<PushInitState> {
    return this.state$.asObservable()
  }

  getEvents(): Observable<PushEvent> {
    return new Observable<PushEvent>((subscriber) => {
      const sub = this.events$.subscribe((evt) => {
        if (evt) subscriber.next(evt)
      })
      return () => sub.unsubscribe()
    })
  }

  async initPushNotifications(): Promise<PushInitState> {
    if (this.initialized) return this.state$.value
    this.initialized = true

    if (Capacitor.getPlatform() === 'web') {
      const s: PushInitState = { status: 'unsupported', reason: 'web' }
      this.state$.next(s)
      return s
    }

    try {
      // Check if push notifications are available
      if (!PushNotifications) {
        const s: PushInitState = { status: 'unsupported', reason: 'web' }
        this.state$.next(s)
        return s
      }

      const permStatus = await PushNotifications.requestPermissions()
      if (permStatus.receive !== 'granted') {
        const s: PushInitState = { status: 'permission_denied' }
        this.state$.next(s)
        return s
      }

      this.registerListeners()
      await PushNotifications.register()

      const s: PushInitState = { status: 'registered' }
      this.state$.next(s)
      return s
    } catch (error) {
      // Silently handle push notification errors - don't crash the app
      console.warn('Push notifications initialization failed:', error)
      const s: PushInitState = { status: 'error', error }
      this.state$.next(s)
      return s
    }
  }

  async register(): Promise<void> {
    if (Capacitor.getPlatform() === 'web') return
    await PushNotifications.register()
  }

  async unregister(): Promise<void> {
    if (Capacitor.getPlatform() === 'web') return
    await PushNotifications.removeAllListeners()
    this.initialized = false
    this.state$.next({ status: 'idle' })
  }

  async sendLocalNotification(title: string, body: string): Promise<void> {
    void title
    void body
  }

  private registerListeners(): void {
    PushNotifications.addListener('registration', (token: Token) => {
      const t = token.value
      this.zone.run(() => {
        const current = this.state$.value
        if (current.status === 'registered') this.state$.next({ status: 'registered', token: t })
        else this.state$.next({ status: 'registered', token: t })
        this.events$.next({ type: 'token', token: t })
      })
    })

    PushNotifications.addListener('registrationError', (error) => {
      this.zone.run(() => this.events$.next({ type: 'registrationError', error }))
    })

    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      this.zone.run(() => this.events$.next({ type: 'received', notification }))
    })

    PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
      this.zone.run(() => this.events$.next({ type: 'actionPerformed', action }))
    })
  }
}
