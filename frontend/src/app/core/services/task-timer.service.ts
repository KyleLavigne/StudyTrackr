import { Injectable, computed, signal, inject, OnDestroy } from '@angular/core';
import { TaskStore } from '../stores/task.store';
import { Task } from '../models/task.model';

interface TimerState {
  readonly task: Task;
  readonly startedAt: number;
  readonly elapsedSeconds: number;
}

@Injectable({
  providedIn: 'root'
})
export class TaskTimerService implements OnDestroy {
  private readonly taskStore = inject(TaskStore);

  private readonly timers = signal<Record<string, TimerState>>({});
  private readonly handles = new Map<string, number>();

  readonly timerState = computed(() => this.timers());
  readonly activeTimers = computed(() => Object.values(this.timers()));

  stateFor(taskId: string): TimerState | null {
    return this.timers()[taskId] ?? null;
  }

  start(task: Task) {
    const taskId = task._id;
    if (this.timers()[taskId]) {
      return;
    }
    const startedAt = Date.now();
    this.timers.update((state) => ({
      ...state,
      [taskId]: { task, startedAt, elapsedSeconds: 0 }
    }));

    const handle = window.setInterval(() => {
      this.timers.update((state) => {
        const current = state[taskId];
        if (!current) {
          return state;
        }
        return {
          ...state,
          [taskId]: {
            ...current,
            elapsedSeconds: Math.floor((Date.now() - current.startedAt) / 1000)
          }
        };
      });
    }, 1000);

    this.handles.set(taskId, handle);
  }

  async stop(taskId: string) {
    const current = this.timers()[taskId];
    if (!current) return;

    const handle = this.handles.get(taskId);
    if (handle) {
      window.clearInterval(handle);
      this.handles.delete(taskId);
    }

    const minutes = Math.max(1, Math.round(current.elapsedSeconds / 60));
    if (minutes > 0) {
      await this.taskStore.addCompletedMinutes(taskId, minutes);
    }

    this.timers.update((state) => {
      const next = { ...state };
      delete next[taskId];
      return next;
    });
  }

  clear(taskId: string) {
    const handle = this.handles.get(taskId);
    if (handle) {
      window.clearInterval(handle);
      this.handles.delete(taskId);
    }
    this.timers.update((state) => {
      const next = { ...state };
      delete next[taskId];
      return next;
    });
  }

  ngOnDestroy() {
    this.handles.forEach((handle) => window.clearInterval(handle));
    this.handles.clear();
  }
}
