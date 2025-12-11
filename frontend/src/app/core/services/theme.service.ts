import { DOCUMENT } from '@angular/common';
import { inject, Injectable, OnDestroy, signal } from '@angular/core';

type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly prefersDark =
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  private readonly mode = signal<ThemeMode>(this.prefersDark?.matches ? 'dark' : 'light');
  private readonly listener = (event: MediaQueryListEvent) => {
    this.setMode(event.matches ? 'dark' : 'light');
  };

  constructor() {
    this.applyTheme(this.mode());
    this.prefersDark?.addEventListener('change', this.listener);
  }

  private setMode(mode: ThemeMode) {
    if (this.mode() === mode) return;
    this.mode.set(mode);
    this.applyTheme(mode);
  }

  private applyTheme(mode: ThemeMode) {
    this.document.documentElement.dataset['theme'] = mode;
  }

  ngOnDestroy() {
    this.prefersDark?.removeEventListener('change', this.listener);
  }
}
