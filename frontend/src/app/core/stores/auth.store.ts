import { inject, Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, firstValueFrom } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { AuthResponse, Credentials, User } from '../models/auth.model';

interface PersistedSession {
  readonly token: string;
  readonly user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthStore {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  private readonly storageKey = 'studytrackr.session';

  private readonly _user = signal<User | null>(null);
  private readonly _token = signal<string | null>(null);
  private readonly _pending = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly user = computed(() => this._user());
  readonly token = computed(() => this._token());
  readonly isAuthenticated = computed(() => Boolean(this._token()));
  readonly pending = computed(() => this._pending());
  readonly error = computed(() => this._error());

  constructor() {
    this.restoreSession();
  }

  async login(credentials: Credentials, redirectTo?: string) {
    await this.authenticate(() => this.authService.login(credentials), 'Welcome back!', redirectTo);
  }

  async register(credentials: Credentials, redirectTo?: string) {
    await this.authenticate(() => this.authService.register(credentials), 'Account created!', redirectTo);
  }

  logout() {
    this._user.set(null);
    this._token.set(null);
    this.persistSession(null);
    void this.router.navigate(['/login']);
  }

  private async authenticate(
    request: () => Observable<AuthResponse>,
    successMessage: string,
    redirectTo?: string
  ) {
    this._pending.set(true);
    this._error.set(null);

    try {
      const response = await firstValueFrom(request());
      this.setSession(response);
      this.snackBar.open(successMessage, 'Close', { duration: 2500 });
      await this.router.navigateByUrl(redirectTo ?? '/dashboard');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authentication failed';
      this._error.set(message);
      this.snackBar.open(message, 'Close', { duration: 3000 });
      throw error;
    } finally {
      this._pending.set(false);
    }
  }

  private setSession(response: AuthResponse) {
    this._user.set(response.user);
    this._token.set(response.token);
    this.persistSession({ user: response.user, token: response.token });
  }

  private restoreSession() {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as PersistedSession;
      if (parsed.token && parsed.user) {
        this._user.set(parsed.user);
        this._token.set(parsed.token);
      }
    } catch {
      localStorage.removeItem(this.storageKey);
    }
  }

  private persistSession(session: PersistedSession | null) {
    if (typeof localStorage === 'undefined') return;
    if (session) {
      localStorage.setItem(this.storageKey, JSON.stringify(session));
    } else {
      localStorage.removeItem(this.storageKey);
    }
  }
}
