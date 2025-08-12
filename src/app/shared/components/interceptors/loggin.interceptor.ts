import {
  HttpEvent,
  HttpEventType,
  HttpHandlerFn,
  HttpRequest }
from "@angular/common/http";
import { Observable, tap } from "rxjs";

/*
  los interceptor son funciones que se ejecutan para tomar una petición HTTP y
  transformarla
  los interceptors no puedes modificar la respuesta ni la request de una petición
  porque son inmutables
  si necesito cambiar eso es necesario usar un clone (.clone)
*/

  // definición de la función
export function loggingInterceptor(

  // es de tipo unknown porque se busca que sea generico
  req: HttpRequest<unknown>,

  // se manda a llamar "next" para que siga ejecutando el procedimiento que se requiere
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  return next(req).pipe(tap(event => {
    if (event.type === HttpEventType.Response) {
      console.log(req.url, 'returned a response with status', event.status);
    }
  }));
}
