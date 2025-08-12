import { inject } from '@angular/core';
import { CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { firstValueFrom } from 'rxjs';

export const IsAdminGuard: CanMatchFn = async(
  route: Route,
  segments: UrlSegment[]
) => {

  const authService = inject(AuthService);

  // obteel primer valor de checkStatus() porque una vez tenga ese valor
  // puedo determinar si es es administrador 'admin' porque ya paso por
  // la autenticación del usuario
  await firstValueFrom(authService.checkStatus());

  // if(authService.isAdmin()) return true;

  return authService.isAdmin();

}
