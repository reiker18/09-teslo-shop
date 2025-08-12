import { Routes } from '@angular/router';
import { IsAdminGuard } from '@auth/guards/is-admin.guard';
import { NotAuthenticatedGuard } from '@auth/guards/not-authenticated.guard';

export const routes: Routes = [
  //  EL ORDEN DE CREACION DE LAS RUTAS ES IMPORTANTE
  // ya que pasa por orden de creación validando las rutas
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes'),

    // uso aca el guard porque cada vez que se navegue a cualquier ruta es necesario
    // varificar usando el guard, los guards se ejecutan en el orden en el que son
    // puestos en este caso primero se ejecuta "NotAuthenticatedGuard" y luego la
    // función, si cualquier guard retorna "false" entonces la ruta no se va a mostrar
    // ** para que continue con la ejecución y se muestre la ruta cada guard debe
    // retornar true, null o undefine **

    canMatch: [
      NotAuthenticatedGuard,

      // también puedo usar una función
      /* () => {
        // dentro de la función puedo hacer uso de injección de dependencias
        console.log('hello from guards');
      } */
    ]
  },
  {
    path: 'admin',
    loadChildren : () => import('./admin-dashboard/admin-dashboard.routes'),
  },
  {
    path: '',
    loadChildren: () => import('./store-front/store-front-routes'),
  }

];
