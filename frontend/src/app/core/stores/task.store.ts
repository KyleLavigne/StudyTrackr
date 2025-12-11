import { inject, Injectable, signal, computed } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';
import { SaveTaskPayload, Task, TaskFilters, UpdateTaskPayload } from '../models/task.model';
import { TaskService } from '../services/task.service';

@Injectable({
  providedIn: 'root'
})
export class TaskStore {
  private readonly taskService = inject(TaskService);
  private readonly snackBar = inject(MatSnackBar);

  private readonly _tasks = signal<readonly Task[]>([]);
  private readonly _loading = signal(false);
  private readonly _filters = signal<TaskFilters>({});

  readonly tasks = computed(() => this._tasks());
  readonly loading = computed(() => this._loading());
  readonly filters = computed(() => this._filters());

  async load(filters?: TaskFilters) {
    const nextFilters = filters ?? this._filters();
    if (filters !== undefined) {
      this._filters.set(filters);
    }
    const shouldShowOpen = nextFilters.status === 'open';
    const queryFilters: TaskFilters = shouldShowOpen
      ? { ...nextFilters, status: undefined }
      : nextFilters;

    this._loading.set(true);
    try {
      const data = await firstValueFrom(this.taskService.list(queryFilters));
      this._tasks.set(shouldShowOpen ? data.filter((task) => task.status !== 'completed') : data);
    } catch (error) {
      this.snackBar.open('Unable to load tasks', 'Close', { duration: 3000 });
      throw error;
    } finally {
      this._loading.set(false);
    }
  }

  async create(payload: SaveTaskPayload) {
    await firstValueFrom(this.taskService.create(payload));
    this.snackBar.open('Task created', 'Close', { duration: 2500 });
    await this.load();
  }

  async update(id: string, payload: UpdateTaskPayload) {
    await firstValueFrom(this.taskService.update(id, payload));
    this.snackBar.open('Task updated', 'Close', { duration: 2500 });
    await this.load();
  }

  async delete(id: string) {
    await firstValueFrom(this.taskService.delete(id));
    this.snackBar.open('Task removed', 'Close', { duration: 2500 });
    await this.load();
  }

  taskById(id: string) {
    return this._tasks().find((task) => task._id === id) ?? null;
  }

  async addCompletedMinutes(id: string, minutes: number) {
    if (minutes <= 0) return;
    const task = this.taskById(id);
    const current = task?.completedMinutes ?? 0;
    await this.update(id, { completedMinutes: current + minutes });
  }
}
