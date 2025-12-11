import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TitleCasePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CourseStore } from '../../core/stores/course.store';
import { TaskStore } from '../../core/stores/task.store';
import { TaskFilters, TaskStatusFilter } from '../../core/models/task.model';

@Component({
  selector: 'app-task-list',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    TitleCasePipe
  ],
  template: `
    <section class="tasks">
      <header class="tasks__header">
        <div>
          <h1>Tasks</h1>
          <p>Filter, sort, and manage every study task.</p>
        </div>
        <a mat-raised-button color="primary" routerLink="/tasks/new" aria-label="Create task">
          <mat-icon aria-hidden="true">add</mat-icon>
          New task
        </a>
      </header>

      <mat-card class="filter-card">
        <form [formGroup]="form" (ngSubmit)="applyFilters()" class="filters">
          <mat-form-field appearance="outline">
            <mat-label>Search</mat-label>
            <input matInput formControlName="search" placeholder="Title or description" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Course</mat-label>
            <mat-select formControlName="course">
              <mat-option value="">All</mat-option>
              @for (course of courseStore.courses(); track course._id) {
                <mat-option [value]="course._id">{{ course.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="">All</mat-option>
              @for (status of statuses(); track status.value) {
                <mat-option [value]="status.value">{{ status.label }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Priority</mat-label>
            <mat-select formControlName="priority">
              <mat-option value="">All</mat-option>
              @for (priority of priorities(); track priority.value) {
                <mat-option [value]="priority.value">{{ priority.label }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>From</mat-label>
            <input matInput [matDatepicker]="fromPicker" formControlName="from" />
            <mat-datepicker-toggle matIconSuffix [for]="fromPicker"></mat-datepicker-toggle>
            <mat-datepicker #fromPicker />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>To</mat-label>
            <input matInput [matDatepicker]="toPicker" formControlName="to" />
            <mat-datepicker-toggle matIconSuffix [for]="toPicker"></mat-datepicker-toggle>
            <mat-datepicker #toPicker />
          </mat-form-field>

          <div class="filter-actions">
            <button mat-stroked-button type="button" (click)="clearFilters()">Clear</button>
            <button mat-raised-button color="primary" type="submit">Apply</button>
          </div>
        </form>
      </mat-card>

      <mat-card>
        <div class="table-header">
          <h2>Task list</h2>
          @if (taskStore.loading()) {
            <mat-spinner diameter="24" />
          }
        </div>

        @if (taskStore.tasks().length === 0 && !taskStore.loading()) {
          <p class="empty-state">
            No tasks match these filters. Try widening the date range or removing filters.
          </p>
        } @else {
          <div class="table-wrapper">
            <table mat-table [dataSource]="taskStore.tasks()" class="task-table">
            <ng-container matColumnDef="title">
              <th mat-header-cell *matHeaderCellDef scope="col">Task</th>
              <td mat-cell *matCellDef="let task">
                <div class="task-title">{{ task.title }}</div>
                <small>{{ task.description || 'No description provided.' }}</small>
              </td>
            </ng-container>

            <ng-container matColumnDef="course">
              <th mat-header-cell *matHeaderCellDef scope="col">Course</th>
              <td mat-cell *matCellDef="let task">{{ task.course?.name ?? 'General' }}</td>
            </ng-container>

            <ng-container matColumnDef="dueDate">
              <th mat-header-cell *matHeaderCellDef scope="col">Due</th>
              <td mat-cell *matCellDef="let task">
                {{ formatDate(task.dueDate) }}
              </td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef scope="col">Status</th>
              <td mat-cell *matCellDef="let task">{{ task.status | titlecase }}</td>
            </ng-container>

            <ng-container matColumnDef="priority">
              <th mat-header-cell *matHeaderCellDef scope="col">Priority</th>
              <td mat-cell *matCellDef="let task">
                <span class="priority-pill" [attr.data-priority]="task.priority">
                  {{ task.priority | titlecase }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="tags">
              <th mat-header-cell *matHeaderCellDef scope="col">Tags</th>
              <td mat-cell *matCellDef="let task">
                @if (task.tags?.length) {
                  <mat-chip-set aria-label="Task tags">
                    @for (tag of task.tags; track tag) {
                      <mat-chip appearance="outlined">{{ tag }}</mat-chip>
                    }
                  </mat-chip-set>
                } @else {
                  <span>&mdash;</span>
                }
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef scope="col">Actions</th>
              <td mat-cell *matCellDef="let task">
                <a
                  mat-icon-button
                  [routerLink]="['/tasks', task._id]"
                  aria-label="View {{ task.title }}"
                >
                  <mat-icon>visibility</mat-icon>
                </a>
                <a
                  mat-icon-button
                  [routerLink]="['/tasks', task._id, 'edit']"
                  aria-label="Edit {{ task.title }}"
                >
                  <mat-icon>edit</mat-icon>
                </a>
                <button
                  mat-icon-button
                  color="warn"
                  (click)="deleteTask(task._id)"
                  aria-label="Delete {{ task.title }}"
                >
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
          </table>
          </div>
        }
      </mat-card>
    </section>
  `,
  styles: [
    `
      .tasks {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        width: 100%;
        box-sizing: border-box;
      }

      .tasks__header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .filters {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        align-items: end;
      }

      .filter-actions {
        display: flex;
        gap: 0.75rem;
        justify-content: flex-end;
      }

      .table-wrapper {
        overflow-x: auto;
      }

      .table-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 1rem;
      }

      .task-table {
        width: 100%;
        min-width: 650px;
      }

      .priority-pill {
        padding: 0.2rem 0.6rem;
        border-radius: 999px;
        font-size: 0.85rem;
      }

      .priority-pill[data-priority='high'] {
        background: rgba(248, 113, 113, 0.25);
        color: #b91c1c;
      }

      .priority-pill[data-priority='medium'] {
        background: rgba(251, 191, 36, 0.25);
        color: #92400e;
      }

      .priority-pill[data-priority='low'] {
        background: rgba(74, 222, 128, 0.25);
        color: #166534;
      }

      .empty-state {
        margin: 0;
      }

      @media (max-width: 635px) {
        .tasks__header a {
          width: 100%;
        }

        .filter-card {
          padding: 1rem;
        }

        .filters {
          grid-template-columns: 1fr;
        }

        .filter-actions {
          flex-direction: column;
          align-items: stretch;
        }

        .table-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 0.5rem;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskListComponent {
  private readonly fb = inject(FormBuilder);
  protected readonly courseStore = inject(CourseStore);
  protected readonly taskStore = inject(TaskStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly displayedColumns = [
    'title',
    'course',
    'dueDate',
    'status',
    'priority',
    'tags',
    'actions'
  ];
  protected readonly statuses = computed(() => [
    { value: 'pending', label: 'Pending' },
    { value: 'in-progress', label: 'In progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'open', label: 'Open (active)' }
  ]);
  protected readonly priorities = computed(() => [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ]);

  protected readonly form = this.fb.group({
    search: [''],
    course: [''],
    status: [''],
    priority: [''],
    from: this.fb.control<Date | null>(null),
    to: this.fb.control<Date | null>(null)
  });

  constructor() {
    void this.courseStore.load();
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const status = params.get('status');
      if (this.isValidStatus(status)) {
        this.form.patchValue({ status }, { emitEvent: false });
        void this.taskStore.load(this.toFilters(this.form.getRawValue()));
      } else {
        this.form.patchValue({ status: '' }, { emitEvent: false });
        void this.taskStore.load({});
      }
    });

    this.form.controls.status.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.applyFilters();
    });
  }

  protected async applyFilters() {
    const filters = this.toFilters(this.form.getRawValue());
    this.syncStatusQuery(filters.status);
    await this.taskStore.load(filters);
  }

  protected clearFilters() {
    this.form.reset({
      search: '',
      course: '',
      status: '',
      priority: '',
      from: null,
      to: null
    });
    this.syncStatusQuery(undefined);
    void this.taskStore.load({});
  }

  protected async deleteTask(id: string) {
    if (confirm('Delete this task?')) {
    await this.taskStore.delete(id);
    }
  }

  protected formatDate(value?: string) {
    if (!value) return 'No due date';
    return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(
      new Date(value)
    );
  }

  private toFilters(formValue: ReturnType<typeof this.form.getRawValue>): TaskFilters {
    return {
      search: formValue.search ?? undefined,
      course: formValue.course || undefined,
      status: this.normalizeStatus(formValue.status),
      priority: this.normalizePriority(formValue.priority),
      from: formValue.from ? formValue.from.toISOString() : undefined,
      to: formValue.to ? formValue.to.toISOString() : undefined
    };
  }

  private normalizeStatus(value: string | null | undefined): TaskFilters['status'] {
    if (this.isValidStatus(value)) {
      return value;
    }
    return undefined;
  }

  private isValidStatus(value: string | null | undefined): value is TaskStatusFilter {
    return value === 'pending' || value === 'in-progress' || value === 'completed' || value === 'open';
  }

  private normalizePriority(value: string | null | undefined): TaskFilters['priority'] {
    if (value === 'low' || value === 'medium' || value === 'high') {
      return value;
    }
    return undefined;
  }

  private syncStatusQuery(status?: TaskStatusFilter) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { status: status ?? null },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }
}
