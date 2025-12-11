import { ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";
import { MatCardModule } from "@angular/material/card";
import { MatIconModule } from "@angular/material/icon";

@Component({
    selector: "app-stat-card",
    imports: [MatCardModule, MatIconModule],
    template: `
        <mat-card
            class="stat-card"
            [attr.aria-label]="ariaLabel()"
            [attr.role]="clickable() ? 'button' : null"
            [attr.tabindex]="clickable() ? '0' : null"
            (click)="handleClick()"
            (keyup.enter)="handleClick()"
            (keyup.space)="handleClick()"
        >
            <div class="stat-card__icon" aria-hidden="true">
                <mat-icon>{{ icon() }}</mat-icon>
            </div>
            <div class="stat-card__content">
                <p class="stat-card__label">{{ label() }}</p>
                <p class="stat-card__value">{{ value() }}</p>
                @if (description()) {
                    <p class="stat-card__description">{{ description() }}</p>
                }
            </div>
        </mat-card>
    `,
    styles: [
        `
      .stat-card {
        display: flex;
        gap: 1rem;
        padding: 1.25rem;
        background: linear-gradient(135deg, #0f172a, #1e3a8a);
        color: #f1f5f9;
        border-radius: 1rem;
        width: 100%;
        min-width: 0;
        box-sizing: border-box;
        flex-wrap: wrap;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }

      .stat-card.clickable,
      .stat-card.clickable:focus-visible {
        cursor: pointer;
      }

      .stat-card.clickable:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.2);
      }

      .stat-card__icon {
        width: 3rem;
        height: 3rem;
        border-radius: 50%;
        background: rgba(15, 23, 42, 0.35);
        display: grid;
        place-items: center;
        flex-shrink: 0;
      }

            .stat-card__icon mat-icon {
                font-size: 1.5rem;
                line-height: 1;
            }

      .stat-card__content {
        min-width: 0;
      }

      .stat-card__label {
        margin: 0;
        font-size: 0.85rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: rgba(248, 250, 252, 0.7);
            }

            .stat-card__value {
                margin: 0;
                font-size: clamp(1.5rem, 2vw, 2rem);
                font-weight: 700;
            }

            .stat-card__description {
                margin: 0.25rem 0 0;
                font-size: 0.95rem;
                color: rgba(248, 250, 252, 0.8);
            }
        `
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: "stat-card-host",
        "[class.clickable]": "clickable()"
    }
})
export class StatCardComponent {
    readonly label = input.required<string>();
    readonly value = input.required<string>();
    readonly icon = input.required<string>();
    readonly description = input<string | null>(null);
    readonly clickable = input(false);
    readonly action = output<void>();
    readonly ariaLabel = computed(() => `${this.label()} ${this.value()}`);

    protected handleClick() {
        if (!this.clickable()) {
            return;
        }
        this.action.emit();
    }
}
