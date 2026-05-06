import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { finalize } from 'rxjs';
import { EstudiantesApiService } from '../../../estudiantes/services/estudiantes-api.service';
import { AuthService } from '../../services/auth.service';

type AuthMode = 'login' | 'register';
type LoginControlName = 'correo' | 'contrasena';
type RegisterControlName =
  | 'nombres'
  | 'apellidos'
  | 'numeroDocumento'
  | 'correo'
  | 'contrasena';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly estudiantesApiService = inject(EstudiantesApiService);

  protected readonly loginForm = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected readonly registerForm = this.fb.nonNullable.group({
    nombres: ['', [Validators.required, Validators.minLength(2)]],
    apellidos: ['', [Validators.required, Validators.minLength(2)]],
    numeroDocumento: ['', [Validators.required, Validators.minLength(5)]],
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected readonly authMode = signal<AuthMode>('login');
  protected readonly isLoading = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly loginSubmitted = signal(false);
  protected readonly registerSubmitted = signal(false);
  protected readonly feedback = signal('');
  protected readonly operationWasSuccessful = signal(false);

  protected readonly passwordInputType = computed(() =>
    this.showPassword() ? 'text' : 'password'
  );

  protected setAuthMode(mode: AuthMode): void {
    if (this.isLoading()) {
      return;
    }

    this.authMode.set(mode);
    this.feedback.set('');
    this.operationWasSuccessful.set(false);
  }

  protected submitLogin(): void {
    this.loginSubmitted.set(true);
    this.feedback.set('');
    this.operationWasSuccessful.set(false);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.feedback.set('Revisa el correo y la contrasena para continuar.');
      return;
    }

    this.isLoading.set(true);

    this.authService
      .login(this.loginForm.getRawValue())
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.operationWasSuccessful.set(response.operacionExitosa);

          if (response.operacionExitosa) {
            const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/portal';
            this.router.navigateByUrl(returnUrl);
            return;
          }

          this.feedback.set(
            response.mensaje ?? 'No fue posible iniciar sesion.'
          );
        },
        error: () => {
          this.feedback.set('No pudimos conectar con el servicio de autenticacion.');
        },
      });
  }

  protected submitRegister(): void {
    this.registerSubmitted.set(true);
    this.feedback.set('');
    this.operationWasSuccessful.set(false);

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.feedback.set('Completa los datos requeridos para crear tu cuenta.');
      return;
    }

    this.isLoading.set(true);

    this.estudiantesApiService
      .crear(this.registerForm.getRawValue())
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.operationWasSuccessful.set(response.operacionExitosa);

          if (response.operacionExitosa) {
            const correo = this.registerForm.controls.correo.value;
            this.registerForm.reset();
            this.loginForm.patchValue({ correo, contrasena: '' });
            this.authMode.set('login');
            this.feedback.set('Cuenta creada correctamente. Ahora inicia sesion.');
            return;
          }

          this.feedback.set(response.mensaje ?? 'No fue posible crear la cuenta.');
        },
        error: () => {
          this.feedback.set('No pudimos conectar con el servicio de registro.');
        },
      });
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  protected hasLoginError(controlName: LoginControlName): boolean {
    const control = this.loginForm.controls[controlName];
    return control.invalid && (control.touched || this.loginSubmitted());
  }

  protected hasRegisterError(controlName: RegisterControlName): boolean {
    const control = this.registerForm.controls[controlName];
    return control.invalid && (control.touched || this.registerSubmitted());
  }
}
