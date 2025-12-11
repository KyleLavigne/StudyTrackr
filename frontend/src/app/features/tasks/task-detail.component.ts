import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TitleCasePipe } from '@angular/common';
import { TaskStore } from '../../core/stores/task.store';
import { Task } from '../../core/models/task.model';

@Component({
  selector: 'app-task-detail',
  imports: [
    RouterLink,
    MatCardModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    TitleCasePipe
  ],
  template: `
    <section class="task-detail">
      <button mat-button routerLink="/tasks" aria-label="Back to tasks">
        <mat-icon>arrow_back</mat-icon>
        Back to tasks
      </button>

      @if (task(); as current) {
        <mat-card>
          <header class="detail-header">
            <div>
              <p class="eyebrow">{{ current.course?.name ?? 'General' }}</p>
              <h1>{{ current.title }}</h1>
              <p>{{ current.description || 'No description' }}</p>
            </div>
            <div class="badge-group">
              <span class="badge" [attr.data-priority]="current.priority">
                {{ current.priority | titlecase }}
              </span>
              <span class="badge" [attr.data-status]="current.status">
                {{ current.status | titlecase }}
              </span>
            </div>
          </header>

          <dl class="detail-grid">
            <div>
              <dt>Due date</dt>
              <dd>{{ formatDate(current.dueDate) }}</dd>
            </div>
            <div>
              <dt>Estimated minutes</dt>
              <dd>{{ current.estimatedMinutes ?? '—' }}</dd>
            </div>
            <div>
              <dt>Completed minutes</dt>
              <dd>{{ current.completedMinutes ?? '—' }}</dd>
            </div>
          </dl>

          <section>
            <h2>Tags</h2>
            @if (current.tags?.length) {
              <mat-chip-set aria-label="Task tags">
                @for (tag of current.tags; track tag) {
                  <mat-chip appearance="outlined">{{ tag }}</mat-chip>
                }
              </mat-chip-set>
            } @else {
              <p class="muted">No tags added.</p>
            }
          </section>

          <div class="actions">
            <a mat-stroked-button [routerLink]="['/tasks', current._id, 'edit']">
              Edit
            </a>
            @if (current.status !== 'completed') {
              <button mat-raised-button color="primary" (click)="markComplete(current)">
                Mark complete
              </button>
            }
          </div>
        </mat-card>
      } @else {
        <p class="muted">Task not found. It may have been deleted.</p>
      }
    </section>
  `,
  styles: [
    `
      .task-detail {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .detail-header {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .badge {
        padding: 0.25rem 0.85rem;
        border-radius: 999px;
        text-transform: capitalize;
      }

      .badge[data-priority='high'] {
        background: rgba(248, 113, 113, 0.25);
        color: #b91c1c;
      }

      .badge[data-priority='medium'] {
        background: rgba(251, 191, 36, 0.25);
        color: #92400e;
      }

      .badge[data-priority='low'] {
        background: rgba(74, 222, 128, 0.25);
        color: #166534;
      }

      .badge[data-status='completed'] {
        background: rgba(34, 197, 94, 0.2);
        color: #166534;
      }

      .detail-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
      }

      dt {
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: rgba(15, 23, 42, 0.6);
      }

      dd {
        margin: 0;
        font-size: 1.1rem;
      }

      .muted {
        color: rgba(15, 23, 42, 0.7);
      }

      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly taskStore = inject(TaskStore);
  protected readonly task = signal<Task | null>(null);

  constructor() {
    void this.loadTask();
  }

  protected formatDate(value?: string) {
    if (!value) return 'No due date';
    return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(
      new Date(value)
    );
  }

  protected async markComplete(task: Task) {
    await this.taskStore.update(task._id, {
      title: task.title,
      description: task.description,
      course: task.course?._id,
      dueDate: task.dueDate,
      priority: task.priority,
      status: 'completed',
      tags: task.tags,
      estimatedMinutes: task.estimatedMinutes,
      completedMinutes: task.completedMinutes
    });
    await this.loadTask();
  }

  private async loadTask() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      await this.router.navigate(['/tasks']);
      return;
    }
    let task = this.taskStore.taskById(id);
    if (!task) {
      await this.taskStore.load({});
      task = this.taskStore.taskById(id);
    }
    if (!task) {
      await this.router.navigate(['/tasks']);
      return;
    }
    this.task.set(task);
  }
}
