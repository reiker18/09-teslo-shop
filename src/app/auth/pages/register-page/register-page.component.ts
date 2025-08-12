import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register-page',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './register-page.component.html',
  styles: ``
})
export class RegisterPageComponent {

  fb = inject(FormBuilder);

  hasErrors = signal(false);
  isPosting = signal(false);
  router = inject(Router);

  authService = inject(AuthService);

  registerForm =  this.fb.group({
    fullname : ['', [Validators.required, Validators.minLength(5)]],
    email : ['', [Validators.required, Validators.email]],
    password : ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit(){
    if(this.registerForm.invalid){
      this.hasErrors.set(true);
      // uso setTimeOut para mostrar un error y después de 2 segundos quitarlo
      setTimeout(() => {
        this.hasErrors.set(false);
      }, 2000);

      return;
    }

    const { fullname = '', email = '', password = '' } = this.registerForm.value;

    this.authService.register(fullname!, email!, password!)
      .subscribe( isRegister => {
        if(isRegister){
          this.router.navigateByUrl('/');
          return;
        }

        this.hasErrors.set(true);
        setTimeout(() => {
          this.hasErrors.set(false);
        }, 2000);

      })
  }
}
