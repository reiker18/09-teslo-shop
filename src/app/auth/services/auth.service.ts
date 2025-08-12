import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthResponse } from '@auth/interfaces/auth-response.interface';
import { User } from '@auth/interfaces/user.interface';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';
const baseUrl = environment.baseUrl;

@Injectable({providedIn: 'root'})
export class AuthService {

  // tiene este valor por defecto porque cuando el usuario recargue el navegador
  // no se sabe si esta autenticado o no
  private _authStatus = signal<AuthStatus>('checking');

  // cuando el servicio se inicializa es null por que no tengo el usuario, ya que
  // es temporal o está en memoria
  private _user = signal<User | null>(null);

  // token de autenticación, cada vez que se llame al servicio el token tendra un
  // valor traido del localStorage
  private _token = signal<string | null>(localStorage.getItem('token'));

  private http = inject(HttpClient);

  // tan pronto el servicio es utilizado verifico el estado de la autenticación
  checkStatusResource = rxResource({
    loader:() => this.checkStatus()
  });

  // ya que no es privado por que no tiene "_" ayuda a al interacción con el
  // _authStatus sin que se vea manipudo directamente
  // computed es una signa de solo lectura
  authStatus = computed<AuthStatus>(() => {
    if( this._authStatus() === 'checking'){ return 'checking';}

    if( this._user() ) {return 'authenticated';}

    return 'not-authenticated';
  });

  user = computed<User | null>(() => this._user());
  isAdmin = computed<boolean>(() => {
      return this.user()?.roles.includes('admin') ?? false;
    });

  token = computed(() => this._token());

  login(email: string, password: string): Observable<boolean>{
    return this.http.post<AuthResponse>(`${baseUrl}/auth/login`,{
      email: email,
      password: password,
    }).pipe(
      map(resp => {
        /* this._user.set(resp.user);
        this._authStatus.set('authenticated');
        this._token.set(resp.token);

        localStorage.setItem('token', resp.token); */
        return this.handleAuthSuccess(resp);
      }),

      // si todo el procedo de login sale bien retorno true
      //map( () => true ),

      // si sucede un error/excepción en cualquier paso anterior
      catchError((error : any) => {
        /* // limpio variables
        this._user.set(null);
        this._token.set(null);
        this._authStatus.set('not-authenticated');

        // false porque algo salió mal
        return of(false) */
        return this.handleAuthError(error);
      })
    )
  }

  checkStatus():Observable<boolean>{
    const token = localStorage.getItem('token');
    if(!token){
      this.logout();
      return of(false);
    }

    return this.http.get<AuthResponse>(`${baseUrl}/auth/check-status`,{
      /* headers:{
        Authorization: `Bearer ${token}`,
      },
 */
    }).pipe(
      map(resp => {
        return this.handleAuthSuccess(resp);
      }),
      //map( () => true ),
      catchError((error : any) => {
        return this.handleAuthError(error);
      })
    );

  }

  logout(){
    this._user.set(null);
    this._token.set(null);
    this._authStatus.set('not-authenticated');

    localStorage.clear();
  }

  private handleAuthSuccess( {token, user}: AuthResponse):boolean{
    this._user.set(user);
    this._authStatus.set('authenticated');
    this._token.set(token);

    localStorage.setItem('token', token);

    return true;
  }

  private handleAuthError( error: any){
    this.logout();
    return of(false);
  }

  register(name: string, email: string, password: string): Observable<boolean>{
    return this.http.post<AuthResponse>(`${baseUrl}/auth/register`,{
      email: email,
      password: password,
      fullName: name,
    }).pipe(
      map(resp => {
        console.log({resp});
        return this.handleAuthSuccess(resp);
      }),
      catchError((error : any) => {
        return this.handleAuthError(error);
      })
    )
  }

}
