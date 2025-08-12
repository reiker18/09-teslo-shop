import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@auth/services/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login-page.component.html',
  styles: ``
})
export class LoginPageComponent {

  fb = inject(FormBuilder);
  hasErrors = signal(false);
  isPosting = signal(false);
  router = inject(Router);

  authService = inject(AuthService);

  loginForm = this.fb.group({
    // usualmente se requiere que las validaciones que se ponene aca sean lo mas
    // parecidas posibles con las validaciones que hace el backend
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit(){
    if(this.loginForm.invalid){
      this.hasErrors.set(true);

      // uso setTimeOut para mostrar un error y después de 2 segundos quitarlo
      setTimeout(() => {
        this.hasErrors.set(false);
      }, 2000);

      return;
    }

    const { email = '', password = '' } = this.loginForm.value;

    this.authService
      .login(email!, password!)
      .subscribe(isAuthenticated => {
        if(isAuthenticated){
          this.router.navigateByUrl('/');
          return;
        }

        this.hasErrors.set(true);
        setTimeout(() => {
          this.hasErrors.set(false);
        }, 2000);

      });

  }

}
