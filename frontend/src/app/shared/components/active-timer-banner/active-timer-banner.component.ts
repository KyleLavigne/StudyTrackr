import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TaskTimerService } from '../../../core/services/task-timer.service';

@Component({
  selector: 'app-active-timer-banner',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatIconModule],
  template: `
    @if (timers().length) {
      <mat-card class="timer-banner" aria-live="polite">
        <div class="timer-banner__content">
          <div>
            <p class="timer-banner__label">Active timer</p>
            <p class="timer-banner__title">{{ timers()[0].task.title }}</p>
            <p class="timer-banner__course">{{ timers()[0].task.course?.name ?? 'General' }}</p>
          </div>
          <div class="timer-banner__time">
            {{ formatElapsed(timers()[0].elapsedSeconds) }}
          </div>
          <button mat-raised-button color="primary" (click)="stop(timers()[0].task._id)">
            Stop & log
          </button>
        </div>
      </mat-card>
    }
  `,
  styles: [
    `
      .timer-banner {
        margin: 0 auto;
        margin-bottom: 1rem;
        max-width: 1200px;
        width: calc(100% - 2rem);
        background: linear-gradient(90deg, #0f172a, #1e3a8a);
        color: #fff;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.2);
      }

      .timer-banner__content {
        display: grid;
        grid-template-columns: 1fr auto auto;
        gap: 1rem;
        align-items: center;
      }

      .timer-banner__label {
        margin: 0;
        text-transform: uppercase;
        font-size: 0.75rem;
        letter-spacing: 0.08em;
        color: rgba(255, 255, 255, 0.7);
      }

      .timer-banner__title {
        margin: 0.1rem 0;
        font-size: 1.15rem;
        font-weight: 700;
      }

      .timer-banner__course {
        margin: 0;
        color: rgba(255, 255, 255, 0.8);
      }

      .timer-banner__time {
        font-size: 2rem;
        font-weight: 600;
      }

      @media (max-width: 700px) {
        .timer-banner__content {
          grid-template-columns: 1fr;
          text-align: left;
        }

        .timer-banner {
          width: calc(100% - 1rem);
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ActiveTimerBannerComponent {
  private readonly timerService = inject(TaskTimerService);
  protected readonly timers = computed(() => this.timerService.activeTimers());

  protected formatElapsed(value: number) {
    const minutes = Math.floor(value / 60)
      .toString()
      .padStart(2, '0');
    const seconds = (value % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  }

  protected stop(taskId: string) {
    void this.timerService.stop(taskId);
  }
}
