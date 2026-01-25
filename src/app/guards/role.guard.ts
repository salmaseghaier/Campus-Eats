import { inject } from '@angular/core'
import { Router, CanActivateFn } from '@angular/router'
import { AuthService } from '../services/auth.service'
import { AppRole } from '../types/auth.types'

export const roleGuard = (allowedRoles: AppRole[]): CanActivateFn => {
  return async (route, state) => {
    const authService = inject(AuthService)
    const router = inject(Router)

    try {
      const currentUser = await authService.requireUser()
      const userRole = await authService.getRole(currentUser.uid)

      if (allowedRoles.includes(userRole)) {
        return true
      }

      const redirectPath = userRole === 'staff' ? '/staff/dashboard' : '/student/menu'
      await router.navigate([redirectPath])
      return false
    } catch {
      await router.navigate(['/login'], {
        queryParams: { returnUrl: state.url },
      })
      return false
    }
  }
}
