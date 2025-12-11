import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatMenuModule } from "@angular/material/menu";
import { AuthStore } from "../../core/stores/auth.store";
import { ActiveTimerBannerComponent } from "../../shared/components/active-timer-banner/active-timer-banner.component";

@Component({
    selector: "app-shell",
    imports: [
        RouterOutlet,
        RouterLink,
        RouterLinkActive,
        MatToolbarModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        ActiveTimerBannerComponent
    ],
    template: `
        <a class="skip-link" href="#main">Skip to main content</a>

        <mat-toolbar color="primary" class="app-toolbar">
            <div class="brand">
                <mat-icon aria-hidden="true">school</mat-icon>
                <span>StudyTrackr</span>
            </div>

            <nav class="main-nav" aria-label="Primary">
                @for (link of navLinks(); track link.path) {
                    <a
                        mat-button
                        routerLinkActive="active"
                        [routerLink]="link.path"
                        [attr.aria-label]="link.label"
                    >
                        {{ link.label }}
                    </a>
                }
            </nav>

            <div class="spacer"></div>

            <ng-container>
                <button
                    mat-icon-button
                    class="nav-toggle"
                    aria-label="Toggle navigation menu"
                    [matMenuTriggerFor]="navMenu"
                >
                    <mat-icon>menu</mat-icon>
                </button>
                <mat-menu #navMenu="matMenu" yPosition="below">
                    @for (link of navLinks(); track link.path) {
                        <button mat-menu-item [routerLink]="link.path">
                            {{ link.label }}
                        </button>
                    }
                </mat-menu>

                @if (authStore.user()) {
                    <button
                        mat-icon-button
                        [matMenuTriggerFor]="profileMenu"
                        aria-label="Account menu"
                    >
                        <mat-icon>account_circle</mat-icon>
                    </button>
                    <mat-menu #profileMenu="matMenu">
                        <div class="profile-info">
                            <p class="profile-label">Signed in as</p>
                            <p class="profile-email">{{ authStore.user()?.email }}</p>
                        </div>
                        <button mat-menu-item (click)="authStore.logout()">
                            <mat-icon>logout</mat-icon>
                            <span>Log out</span>
                        </button>
                    </mat-menu>
                }
            </ng-container>
        </mat-toolbar>

        <app-active-timer-banner />

        <main id="main" class="shell-content">
            <router-outlet />
        </main>
    `,
    styles: [
        `
            :host {
                display: flex;
                flex-direction: column;
                min-height: 100vh;
                background: var(--surface);
            }

            .skip-link {
                position: absolute;
                top: -999px;
                left: 50%;
                transform: translateX(-50%);
                background: #fff;
                color: #0f172a;
                padding: 0.5rem 1rem;
                z-index: 10;
            }

            .skip-link:focus {
                top: 0.5rem;
            }

            .app-toolbar {
                position: sticky;
                top: 0;
                z-index: 9;
                display: flex;
                gap: 1rem;
                width: 100%;
                box-sizing: border-box;
            }

            .brand {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                font-weight: 600;
                letter-spacing: 0.05em;
            }

            .main-nav {
                display: flex;
                gap: 0.5rem;
            }

            .nav-toggle {
                display: none;
            }

            .main-nav a.active {
                background: rgba(255, 255, 255, 0.2);
            }

            .spacer {
                flex: 1;
            }

            .shell-content {
                flex: 1;
                padding: clamp(1rem, 2vw, 2rem);
                max-width: 1200px;
                width: 100%;
                margin: 0 auto;
                box-sizing: border-box;
            }

            .profile-info {
                padding: 0.5rem 1.5rem 0.5rem 1rem;
            }

            .profile-label {
                margin: 0;
                font-size: 0.75rem;
                color: rgba(15, 23, 42, 0.7);
            }

            .profile-email {
                margin: 0;
                font-weight: 600;
            }

            @media (max-width: 800px) {
                .main-nav {
                    flex-wrap: wrap;
                }
            }

            @media (max-width: 550px) {
                .main-nav {
                    display: none;
                }

                .nav-toggle {
                    display: inline-flex;
                }
            }
        `
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShellComponent {
    protected readonly navLinks = signal([
        { path: "/dashboard", label: "Dashboard" },
        { path: "/courses", label: "Courses" },
        { path: "/tasks", label: "Tasks" }
    ]);

    constructor(protected readonly authStore: AuthStore) {}
}
