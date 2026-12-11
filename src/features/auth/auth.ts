import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/AuthService';

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule],
  templateUrl: './auth.html',
})
export class AuthPage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

	readonly form = this.fb.group({
		fullName: [""],
		email: ["", [Validators.required, Validators.email]],
		password: ["", [Validators.required, Validators.minLength(8)]],
		confirmPassword: [""],
	});

  setMode(nextMode: 'login' | 'register') {
    this.mode.set(nextMode);
    this.errorMessage.set(null);
  }

  onSubmit() {
    this.errorMessage.set(null);

    if (this.form.invalid) {
      this.errorMessage.set('Revisa tu correo y que la contraseña tenga al menos 8 caracteres.');
      return;
    }

    const { fullName, email, password, confirmPassword } = this.form.getRawValue();

    if (this.mode() === 'register') {
      if (fullName.trim().length < 2) {
        this.errorMessage.set('Ingresa tu nombre completo.');
        return;
      }
      if (password !== confirmPassword) {
        this.errorMessage.set('Las contraseñas no coinciden.');
        return;
      }
    }

    this.loading.set(true);

    const request$ =
      this.mode() === 'login'
        ? this.auth.login({ email, password })
        : this.auth.register({ fullName: fullName.trim(), email, password });

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/boards']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const apiMsg = err.error?.message;
        this.errorMessage.set(
          Array.isArray(apiMsg)
            ? apiMsg[0]
            : apiMsg || 'No se pudo conectar con el servidor.',
        );
      },
    });
  }
}
