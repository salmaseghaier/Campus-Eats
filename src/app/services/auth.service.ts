import { Injectable, inject } from '@angular/core'
import {
  Auth,
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  user,
} from '@angular/fire/auth'
import { Firestore, doc, docData, setDoc } from '@angular/fire/firestore'
import { Router } from '@angular/router'
import { Observable, firstValueFrom, map } from 'rxjs'
import {
  AppRole,
  AppUserProfile,
  AppUserProfileDoc,
} from '../types/auth.types'
import { toDate } from '../utils'

export { AppRole, AppUserProfile } from '../types/auth.types'

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(Auth)
  private readonly firestore = inject(Firestore)
  private readonly router = inject(Router)

  readonly user$: Observable<User | null> = user(this.auth)

  async register(
    email: string,
    password: string,
    role: AppRole,
    name: string
  ): Promise<User> {
    const credential = await createUserWithEmailAndPassword(
      this.auth,
      email,
      password
    )

    const profile: AppUserProfile = {
      email,
      role,
      name,
      createdAt: new Date(),
    }

    const userDocRef = doc(this.firestore, `users/${credential.user.uid}`)
    await setDoc(userDocRef, profile)

    return credential.user
  }

  async login(email: string, password: string): Promise<User> {
    const credential = await signInWithEmailAndPassword(
      this.auth,
      email,
      password
    )

    const role = await this.getRole(credential.user.uid)
    await this.redirectAfterLogin(role)

    return credential.user
  }

  async logout(): Promise<void> {
    await signOut(this.auth)
    await this.router.navigate(['/login'])
  }

  getCurrentUser(): User | null {
    return this.auth.currentUser
  }

  getProfile$(uid: string): Observable<AppUserProfile | null> {
    const ref = doc(this.firestore, `users/${uid}`)
    return docData(ref).pipe(
      map((data) => {
        if (!data) return null
        return this.mapProfileDoc(data as AppUserProfileDoc)
      })
    )
  }

  async getProfile(uid: string): Promise<AppUserProfile | null> {
    return firstValueFrom(this.getProfile$(uid))
  }

  getRole$(uid: string): Observable<AppRole> {
    return this.getProfile$(uid).pipe(
      map((profile) => profile?.role ?? 'student')
    )
  }

  async getRole(uid: string): Promise<AppRole> {
    return firstValueFrom(this.getRole$(uid))
  }

  async requireUser(): Promise<User> {
    const u = this.auth.currentUser ?? (await firstValueFrom(this.user$))
    if (!u) throw new Error('Utilisateur non connecté')
    return u
  }

  private async redirectAfterLogin(role: AppRole): Promise<void> {
    const target = role === 'staff' ? '/staff/dashboard' : '/student/menu'
    await this.router.navigate([target])
  }

  private mapProfileDoc(docData: AppUserProfileDoc): AppUserProfile {
    return {
      ...docData,
      createdAt: toDate(docData.createdAt),
    }
  }
}
