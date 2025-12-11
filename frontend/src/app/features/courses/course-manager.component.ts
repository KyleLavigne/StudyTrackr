import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CourseStore } from '../../core/stores/course.store';
import { Course } from '../../core/models/course.model';

@Component({
  selector: 'app-course-manager',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  template: `
    <section class="course-manager">
      <header>
        <h1>Courses</h1>
        <p>Organize every task by course code, color, and description.</p>
      </header>

      <div class="layout">
        <mat-card class="form-card">
          <h2>{{ editingCourse() ? 'Update course' : 'Add a course' }}</h2>
          <form (ngSubmit)="submit()" [formGroup]="form">
            <mat-form-field appearance="outline">
              <mat-label>Course name</mat-label>
              <input matInput formControlName="name" required />
              @if (name.invalid && name.touched) {
                <mat-error>Enter a course name.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Course code</mat-label>
              <input matInput formControlName="code" />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Color</mat-label>
              <input matInput type="color" formControlName="color" aria-label="Course color" />
            </mat-form-field>

            <div class="form-actions">
              <button mat-stroked-button type="button" (click)="reset()">Cancel</button>
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
                {{ editingCourse() ? 'Save changes' : 'Create course' }}
              </button>
            </div>
          </form>
        </mat-card>

        <mat-card class="table-card">
          <div class="table-header">
            <h2>Course list</h2>
            @if (courseStore.loading()) {
              <mat-spinner diameter="24" />
            } @else {
              <button mat-icon-button aria-label="Refresh courses" (click)="refresh()">
                <mat-icon>refresh</mat-icon>
              </button>
            }
          </div>

          @if (courseStore.courses().length === 0 && !courseStore.loading()) {
            <p class="empty-state">Add your first course to start planning tasks.</p>
          } @else {
            <table mat-table [dataSource]="courseStore.courses()" class="course-table">
              <ng-container matColumnDef="color">
                <th mat-header-cell *matHeaderCellDef scope="col">Color</th>
                <td mat-cell *matCellDef="let course">
                  <span class="color-pill" [style.background]="course.color ?? '#cbd5f5'"></span>
                </td>
              </ng-container>

              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef scope="col">Course</th>
                <td mat-cell *matCellDef="let course">
                  <div class="course-name">{{ course.name }}</div>
                  <small>{{ course.code || 'No code' }}</small>
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef scope="col">Actions</th>
                <td mat-cell *matCellDef="let course">
                  <button
                    mat-icon-button
                    (click)="startEdit(course)"
                    aria-label="Edit course {{ course.name }}"
                  >
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button
                    mat-icon-button
                    color="warn"
                    (click)="remove(course)"
                    aria-label="Delete course {{ course.name }}"
                  >
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
            </table>
          }
        </mat-card>
      </div>
    </section>
  `,
  styles: [
    `
      .course-manager {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .layout {
        display: grid;
        gap: 1.5rem;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        align-items: start;
      }

      form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
      }

      .table-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 1rem;
      }

      .course-table {
        width: 100%;
      }

      .color-pill {
        width: 1.5rem;
        height: 1.5rem;
        border-radius: 50%;
        display: inline-block;
        border: 2px solid rgba(15, 23, 42, 0.1);
      }

      .course-name {
        font-weight: 600;
      }

      .empty-state {
        margin: 0;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CourseManagerComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly courseStore = inject(CourseStore);
  protected readonly editingCourse = signal<Course | null>(null);
  protected readonly displayedColumns = ['color', 'name', 'actions'];

  protected readonly form = this.fb.group({
    name: ['', Validators.required],
    code: [''],
    color: ['#2563eb']
  });

  protected get name(): FormControl<string> {
    return this.form.controls.name;
  }

  constructor() {
    void this.courseStore.load(true);
  }

  protected startEdit(course: Course) {
    this.editingCourse.set(course);
    this.form.patchValue({
      name: course.name,
      code: course.code ?? '',
      color: course.color ?? '#2563eb'
    });
  }

  protected reset() {
    this.editingCourse.set(null);
    this.form.reset({ name: '', code: '', color: '#2563eb' });
  }

  protected async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue();
    if (this.editingCourse()) {
      await this.courseStore.update(this.editingCourse()!._id, payload);
    } else {
      await this.courseStore.create(payload);
    }
    this.reset();
  }

  protected async remove(course: Course) {
    if (confirm(`Delete ${course.name}? This cannot be undone.`)) {
      await this.courseStore.delete(course._id);
      if (this.editingCourse()?._id === course._id) {
        this.reset();
      }
    }
  }

  protected refresh() {
    void this.courseStore.refresh();
  }
}
