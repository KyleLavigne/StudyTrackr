import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthStore } from '../../core/stores/auth.store';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <section class="auth-shell">
      <mat-card>
        <header>
          <h1>Create your account</h1>
          <p>Set up StudyTrackr in minutes and keep courses and deadlines organized.</p>
        </header>

        <form (ngSubmit)="submit()" [formGroup]="form" aria-label="Register form">
          <mat-form-field appearance="outline">
            <mat-label>Email address</mat-label>
            <input matInput formControlName="email" type="email" autocomplete="email" required />
            @if (email.invalid && email.touched) {
              <mat-error>Provide a valid email.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Password</mat-label>
            <input
              matInput
              formControlName="password"
              [type]="passwordVisible() ? 'text' : 'password'"
              autocomplete="new-password"
              required
            />
            <button
              mat-icon-button
              matSuffix
              type="button"
              (click)="togglePasswordVisibility()"
              [attr.aria-pressed]="passwordVisible()"
              aria-label="Toggle password visibility"
            >
              <mat-icon>{{ passwordVisible() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            @if (password.invalid && password.touched) {
              <mat-error>Password must be at least 6 characters.</mat-error>
            }
          </mat-form-field>

          @if (authStore.error()) {
            <p class="form-error" role="alert">{{ authStore.error() }}</p>
          }

          <button
            mat-raised-button
            color="primary"
            type="submit"
            [disabled]="form.invalid || authStore.pending()"
          >
            @if (authStore.pending()) {
              <mat-spinner diameter="18" />
            }
            <span>Create account</span>
          </button>
        </form>

        <p class="switch-auth">
          Already registered?
          <a routerLink="/login">Sign in</a>
        </p>
      </mat-card>
    </section>
  `,
  styles: [
    `
      .auth-shell {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        background: radial-gradient(circle at top, rgba(30, 64, 175, 0.2), transparent 60%);
      }

      mat-card {
        width: min(420px, 100%);
        padding: 2rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      button[type='submit'] {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
      }

      .switch-auth {
        text-align: center;
        margin: 0;
      }

      .form-error {
        color: #b91c1c;
        margin: 0;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly authStore = inject(AuthStore);
  protected readonly passwordVisible = signal(false);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  protected get email(): FormControl<string> {
    return this.form.controls.email;
  }

  protected get password(): FormControl<string> {
    return this.form.controls.password;
  }

  protected togglePasswordVisibility() {
    this.passwordVisible.update((visible) => !visible);
  }

  protected async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    await this.authStore.register(this.form.getRawValue(), '/dashboard');
  }
}
