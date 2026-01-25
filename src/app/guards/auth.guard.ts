import { inject } from '@angular/core'
import { Router, CanActivateFn } from '@angular/router'
import { Auth } from '@angular/fire/auth'
import { firstValueFrom } from 'rxjs'
import { user } from '@angular/fire/auth'

export const authGuard: CanActivateFn = async (route, state) => {
  const auth = inject(Auth)
  const router = inject(Router)

  try {
    const currentUser = auth.currentUser ?? (await firstValueFrom(user(auth)))

    if (currentUser) {
      return true
    }

    await router.navigate(['/login'], {
      queryParams: { returnUrl: state.url },
    })
    return false
  } catch {
    await router.navigate(['/login'], {
      queryParams: { returnUrl: state.url },
    })
    return false
  }
}
