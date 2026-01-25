import { inject } from '@angular/core'
import { Router, CanActivateFn } from '@angular/router'
import { Auth, user } from '@angular/fire/auth'
import { AuthService } from '../services/auth.service'
import { firstValueFrom } from 'rxjs'

export const guestGuard: CanActivateFn = async () => {
  const auth = inject(Auth)
  const authService = inject(AuthService)
  const router = inject(Router)

  try {
    const currentUser = auth.currentUser ?? (await firstValueFrom(user(auth)))

    if (!currentUser) {
      return true
    }

    const userRole = await authService.getRole(currentUser.uid)
    const redirectPath = userRole === 'staff' ? '/staff/dashboard' : '/student/menu'
    await router.navigate([redirectPath])
    return false
  } catch {
    return true
  }
}
