import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { TitleCasePipe } from '@angular/common';
import { CourseStore } from '../../core/stores/course.store';
import { TaskStore } from '../../core/stores/task.store';
import { SaveTaskPayload, TaskPriority, TaskStatus } from '../../core/models/task.model';

type TaskFormGroup = FormGroup<{
  title: FormControl<string>;
  description: FormControl<string | null>;
  course: FormControl<string | null>;
  dueDate: FormControl<Date | null>;
  priority: FormControl<TaskPriority>;
  status: FormControl<TaskStatus>;
  tags: FormControl<string | null>;
  estimatedMinutes: FormControl<number | null>;
  completedMinutes: FormControl<number | null>;
}>;

@Component({
  selector: 'app-task-editor',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    TitleCasePipe
  ],
  template: `
    <section class="task-editor">
      <header>
        <button mat-button routerLink="/tasks" aria-label="Back to tasks">
          <mat-icon>arrow_back</mat-icon>
          Back
        </button>
        <h1>{{ editingId() ? 'Edit task' : 'New task' }}</h1>
        <p>Describe the work, attach it to a course, pick a due date, and set a priority.</p>
      </header>

      <mat-card>
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="grid">
            <mat-form-field appearance="outline">
              <mat-label>Title</mat-label>
              <input matInput formControlName="title" required />
              @if (form.controls.title.invalid && form.controls.title.touched) {
                <mat-error>Enter a title.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Course</mat-label>
              <mat-select formControlName="course">
                <mat-option value="">General</mat-option>
                @for (course of courseStore.courses(); track course._id) {
                  <mat-option [value]="course._id">{{ course.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Due date</mat-label>
              <input matInput [matDatepicker]="picker" formControlName="dueDate" />
              <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
              <mat-datepicker #picker />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Priority</mat-label>
              <mat-select formControlName="priority" required>
                @for (priority of priorities(); track priority) {
                  <mat-option [value]="priority">{{ priority | titlecase }}</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status" required>
                @for (status of statuses(); track status) {
                  <mat-option [value]="status">{{ status | titlecase }}</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Estimated minutes</mat-label>
              <input matInput type="number" min="0" formControlName="estimatedMinutes" />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Completed minutes</mat-label>
              <input matInput type="number" min="0" formControlName="completedMinutes" />
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea matInput rows="4" formControlName="description"></textarea>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Tags</mat-label>
            <input
              matInput
              formControlName="tags"
              placeholder="Comma separated (e.g. reading,draft,study group)"
            />
          </mat-form-field>

          <div class="actions">
            <button mat-stroked-button type="button" routerLink="/tasks">Cancel</button>
            <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
              {{ editingId() ? 'Save changes' : 'Create task' }}
            </button>
          </div>
        </form>
      </mat-card>
    </section>
  `,
  styles: [
    `
      .task-editor {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 1rem;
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
export class TaskEditorComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly courseStore = inject(CourseStore);
  protected readonly taskStore = inject(TaskStore);
  protected readonly priorities = signal<TaskPriority[]>(['low', 'medium', 'high']);
  protected readonly statuses = signal<TaskStatus[]>(['pending', 'in-progress', 'completed']);
  protected readonly editingId = signal<string | null>(null);

  protected readonly form: TaskFormGroup = this.fb.group({
    title: this.fb.control('', { validators: [Validators.required], nonNullable: true }),
    description: this.fb.control<string | null>(null),
    course: this.fb.control<string | null>(null),
    dueDate: this.fb.control<Date | null>(null),
    priority: this.fb.control<TaskPriority>('medium', { nonNullable: true }),
    status: this.fb.control<TaskStatus>('pending', { nonNullable: true }),
    tags: this.fb.control<string | null>(null),
    estimatedMinutes: this.fb.control<number | null>(null),
    completedMinutes: this.fb.control<number | null>(null)
  });

  constructor() {
    void this.courseStore.load();
    void this.taskStore.load({});
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editingId.set(id);
      void this.prefill(id);
    }
  }

  protected async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.toPayload(this.form.getRawValue());
    if (this.editingId()) {
      await this.taskStore.update(this.editingId()!, payload);
    } else {
      await this.taskStore.create(payload);
    }
    await this.router.navigate(['/tasks']);
  }

  private async prefill(id: string) {
    let task = this.taskStore.taskById(id);
    if (!task) {
      await this.taskStore.load({});
      task = this.taskStore.taskById(id);
    }
    if (!task) {
      await this.router.navigate(['/tasks']);
      return;
    }

    this.form.patchValue({
      title: task.title,
      description: task.description ?? '',
      course: task.course?._id ?? null,
      dueDate: task.dueDate ? new Date(task.dueDate) : null,
      priority: task.priority,
      status: task.status,
      tags: task.tags?.join(',') ?? null,
      estimatedMinutes: task.estimatedMinutes ?? null,
      completedMinutes: task.completedMinutes ?? null
    });
  }

  private toPayload(value: TaskFormGroup['value']): SaveTaskPayload {
    const tags =
      value.tags
        ?.split(',')
        .map((tag) => tag.trim())
        .filter((tag) => Boolean(tag)) ?? [];

    return {
      title: value.title ?? '',
      description: value.description || undefined,
      course: value.course || undefined,
      dueDate: value.dueDate ? value.dueDate.toISOString() : undefined,
      priority: (value.priority ?? 'medium') as TaskPriority,
      status: (value.status ?? 'pending') as TaskStatus,
      tags,
      estimatedMinutes: value.estimatedMinutes ?? undefined,
      completedMinutes: value.completedMinutes ?? undefined
    };
  }
}
