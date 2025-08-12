import { inject } from '@angular/core';
import { CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { firstValueFrom } from 'rxjs';

export const NotAuthenticatedGuard: CanMatchFn = async (
  route: Route,
  segments: UrlSegment[]
) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  // firstValueFrom -> permite enviar un observable y esperar la respuesta
  // como si fuera una promesa
  const isAuthenticated = await firstValueFrom( authService.checkStatus() );

  if( isAuthenticated ){
    router.navigateByUrl('/');

    // retorno false para que el usuario no vea la ruta
    return false;
  }


  return true;
}
