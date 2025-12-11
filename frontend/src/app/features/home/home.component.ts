import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgOptimizedImage } from '@angular/common';

/**
 * Public landing page shown before authentication.
 * Emphasizes the hero CTA and a quick feature grid using shared theme tokens.
 */
@Component({
  selector: 'app-home',
  imports: [RouterLink, MatButtonModule, MatIconModule, NgOptimizedImage],
  template: `
    <section class="hero">
      <div class="hero__content">
        <p class="eyebrow">Organize smarter</p>
        <h1>Own your study plan with clarity</h1>
        <p class="subtitle">
          StudyTrackr keeps every assignment, exam, and reading list aligned so you always know what
          matters most right now.
        </p>
        <div class="hero__actions">
          <a mat-raised-button color="primary" routerLink="/register" aria-label="Create account">
            Get started
          </a>
          <a mat-button routerLink="/login" aria-label="Sign in">
            <mat-icon aria-hidden="true">login</mat-icon>
            Sign in
          </a>
        </div>
      </div>
      <div class="hero__illustration">
        <img
          ngSrc="assets/hero-illustration.svg"
          alt="Illustration of a student organizing their study tasks"
          width="400"
          height="260"
          priority
        />
      </div>
    </section>

    <section class="features" aria-label="Key benefits">
      @for (feature of features(); track feature.title) {
        <article class="feature-card">
          <mat-icon aria-hidden="true">{{ feature.icon }}</mat-icon>
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.description }}</p>
        </article>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        padding: clamp(2rem, 6vw, 4rem);
        background: var(--hero-background);
        color: var(--text-color);
      }

      .hero {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 2rem;
        align-items: center;
      }

      .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.3em;
        color: var(--accent-color);
        font-weight: 600;
      }

      .subtitle {
        color: var(--text-muted);
        font-size: 1.05rem;
        max-width: 42ch;
      }

      h1 {
        font-size: clamp(2rem, 4vw, 3rem);
        margin-bottom: 1rem;
        color: var(--text-color);
      }

      .hero__actions {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .hero__illustration {
        display: flex;
        justify-content: center;
      }

      .features {
        margin-top: 3rem;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1.5rem;
      }

      .feature-card {
        background: var(--surface-card);
        padding: 1.5rem;
        border-radius: 1rem;
        box-shadow: var(--feature-card-shadow);
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        color: var(--text-color);
      }

      .feature-card p {
        color: var(--text-muted);
      }

      .feature-card mat-icon {
        color: var(--accent-color);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent {
  // Static marketing highlights; kept in a signal in case we localize later.
  protected readonly features = signal([
    {
      icon: 'dashboard_customize',
      title: 'Unified dashboard',
      description: 'See urgent tasks, upcoming deadlines, and workload trends in a single space.'
    },
    {
      icon: 'checklist',
      title: 'Structured tasks',
      description: 'Tag work by course, priority, and due date so nothing slips through.'
    },
    {
      icon: 'query_stats',
      title: 'Progress analytics',
      description: 'Visualize progress, study time, and completion rates to plan smarter.'
    }
  ]);
}
