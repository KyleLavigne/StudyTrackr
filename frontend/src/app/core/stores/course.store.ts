import { inject, Injectable, signal, computed } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';
import { Course, SaveCoursePayload } from '../models/course.model';
import { CourseService } from '../services/course.service';

@Injectable({
  providedIn: 'root'
})
export class CourseStore {
  private readonly courseService = inject(CourseService);
  private readonly snackBar = inject(MatSnackBar);

  private readonly _courses = signal<readonly Course[]>([]);
  private readonly _loading = signal(false);

  readonly courses = computed(() => this._courses());
  readonly loading = computed(() => this._loading());

  async load(force = false) {
    if (this._courses().length && !force) return;
    await this.refresh();
  }

  async refresh() {
    this._loading.set(true);
    try {
      const data = await firstValueFrom(this.courseService.list());
      this._courses.set(data);
    } catch (error) {
      this.snackBar.open('Failed to load courses', 'Close', { duration: 3000 });
      throw error;
    } finally {
      this._loading.set(false);
    }
  }

  async create(payload: SaveCoursePayload) {
    await firstValueFrom(this.courseService.create(payload));
    this.snackBar.open('Course saved', 'Close', { duration: 2500 });
    await this.refresh();
  }

  async update(id: string, payload: SaveCoursePayload) {
    await firstValueFrom(this.courseService.update(id, payload));
    this.snackBar.open('Course updated', 'Close', { duration: 2500 });
    await this.refresh();
  }

  async delete(id: string) {
    await firstValueFrom(this.courseService.delete(id));
    this.snackBar.open('Course deleted', 'Close', { duration: 2500 });
    await this.refresh();
  }

  courseById(id: string) {
    return this._courses().find((course) => course._id === id) ?? null;
  }
}
