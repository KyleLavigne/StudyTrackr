import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatSnackBarModule],
  template: '<router-outlet />',
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        background: var(--surface);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  private readonly theme = inject(ThemeService);
}
