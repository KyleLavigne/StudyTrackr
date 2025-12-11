import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TaskStore } from '../../core/stores/task.store';
import { Task } from '../../core/models/task.model';
import { TaskTimerService } from '../../core/services/task-timer.service';

@Component({
  selector: 'app-task-time-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>Track study minutes</h2>
    <mat-dialog-content>
      <p class="dialog-help">
        Add minutes manually or start a timer for any task. Stopping a timer automatically adds the
        elapsed time.
      </p>

      @if (taskStore.loading()) {
        <div class="center">
          <mat-spinner diameter="36" />
        </div>
      } @else {
        <div class="task-time-list">
          @for (task of tasks(); track task._id) {
            <section class="task-time-card">
              <header>
                <div>
                  <h3>{{ task.title }}</h3>
                  <p>{{ task.course?.name ?? 'General' }}</p>
                </div>
                <span class="tracked">Tracked: {{ task.completedMinutes ?? 0 }} min</span>
              </header>

              <div class="time-actions">
                <mat-form-field appearance="outline">
                  <mat-label>Add minutes</mat-label>
                  <input
                    matInput
                    type="number"
                    min="1"
                    [formControl]="minutesControl(task._id)"
                    aria-label="Minutes to add"
                  />
                </mat-form-field>
                <button mat-stroked-button type="button" (click)="addMinutes(task)">
                  Add
                </button>
                <button mat-raised-button color="primary" type="button" (click)="toggleTimer(task)">
                  {{ timerService.stateFor(task._id) ? 'Stop timer' : 'Start timer' }}
                </button>
              </div>

              @if (timerService.stateFor(task._id)) {
                <p class="timer-status">
                  Elapsed:
                  {{ formatElapsed(timerService.stateFor(task._id)?.elapsedSeconds ?? 0) }}
                </p>
              }
            </section>
          }
        </div>
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="dialogRef.close()">Close</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      :host {
        color: var(--text-color);
      }

      .dialog-help {
        margin-top: 0;
        color: var(--text-muted);
      }

      .task-time-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        margin-top: 1rem;
      }

      .task-time-card {
        border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 0.75rem;
        padding: 1rem;
        background: var(--surface-card);
        color: var(--text-color);
      }

      header {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
      }

      header h3 {
        margin: 0;
      }

      header p {
        margin: 0;
        color: var(--text-muted);
      }

      .tracked {
        font-weight: 600;
        color: var(--text-color);
      }

      .time-actions {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(140px, auto));
        gap: 0.75rem;
        margin-top: 0.75rem;
        align-items: center;
      }

      .timer-status {
        margin: 0.5rem 0 0;
        font-weight: 600;
        color: var(--text-color);
      }

      .center {
        display: flex;
        justify-content: center;
        padding: 2rem 0;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskTimeDialogComponent implements OnDestroy {
  protected readonly taskStore = inject(TaskStore);
  protected readonly timerService = inject(TaskTimerService);
  protected readonly dialogRef = inject(MatDialogRef<TaskTimeDialogComponent>);

  private readonly minuteControls = new Map<string, FormControl<number | null>>();

  protected readonly tasks = computed(() =>
    this.taskStore.tasks().filter((task) => task.status !== 'completed')
  );

  constructor() {
    void this.taskStore.load({});
  }

  protected minutesControl(taskId: string) {
    if (!this.minuteControls.has(taskId)) {
      this.minuteControls.set(taskId, new FormControl<number | null>(null));
    }
    return this.minuteControls.get(taskId)!;
  }

  protected async addMinutes(task: Task) {
    const control = this.minutesControl(task._id);
    const minutes = Number(control.value ?? 0);
    if (!Number.isFinite(minutes) || minutes <= 0) {
      return;
    }
    await this.taskStore.addCompletedMinutes(task._id, minutes);
    control.reset();
  }

  protected toggleTimer(task: Task) {
    const current = this.timerService.stateFor(task._id);
    if (current) {
      void this.timerService.stop(task._id);
    } else {
      this.timerService.start(task);
    }
  }

  protected formatElapsed(value: number) {
    const minutes = Math.floor(value / 60)
      .toString()
      .padStart(2, '0');
    const seconds = (value % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  }

  ngOnDestroy() {
    // timers persist via TaskTimerService; no cleanup required here
  }
}
