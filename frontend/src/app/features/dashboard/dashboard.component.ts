import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { TitleCasePipe } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Chart, ChartData } from 'chart.js/auto';
import { TaskStore } from '../../core/stores/task.store';
import { Task } from '../../core/models/task.model';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { TaskTimeDialogComponent } from '../tasks/task-time-dialog.component';
import { TaskTimerService } from '../../core/services/task-timer.service';

const daysFromNow = (dateString?: string) => {
  if (!dateString) return Number.POSITIVE_INFINITY;
  const due = new Date(dateString).getTime();
  const now = new Date().setHours(0, 0, 0, 0);
  return (due - now) / 86_400_000;
};

/**
 * Authenticated dashboard summarizing task progress and surfacing upcoming work.
 * Also exposes quick actions via stat cards (open tasks, completed tasks, study minutes).
 */
@Component({
  selector: 'app-dashboard',
  imports: [
    MatCardModule,
    MatListModule,
    MatIconModule,
    TitleCasePipe,
    StatCardComponent,
    MatDialogModule
  ],
  template: `
    <section class="dashboard">
      <header>
        <h1>Dashboard</h1>
        <p>Keep a pulse on everything due this week across every course.</p>
      </header>

      <div class="stats-grid">
        <app-stat-card
          [clickable]="true"
          (action)="goToTasks('open')"
          label="Open tasks"
          [value]="summary().openCount.toString()"
          icon="pending_actions"
          [description]="summary().openDescription"
        />
        <app-stat-card
          [clickable]="true"
          (action)="goToTasks('completed')"
          label="Completed"
          [value]="summary().completedCount.toString()"
          icon="task_alt"
          [description]="summary().completedDescription"
        />
        <app-stat-card
          [clickable]="true"
          (action)="openStudyDialog()"
          label="Study minutes"
          [value]="summary().studyMinutes.toString()"
          icon="schedule"
          [description]="summary().studyDescription"
        />
      </div>

      <section class="charts">
        <mat-card class="chart-card" aria-label="Task status distribution chart">
          <h2>Status distribution</h2>
          <canvas #statusChart height="200" aria-label="Task status chart"></canvas>
        </mat-card>

        <mat-card class="list-card" aria-label="Upcoming tasks">
          <h2>Due soon</h2>
          @if (dueSoon().length === 0) {
            <p class="empty-state">You are all caught up for the next week.</p>
          } @else {
            <mat-list>
              @for (task of dueSoon(); track task._id) {
                <mat-list-item>
                  <mat-icon matListIcon aria-hidden="true">event</mat-icon>
                  <div matLine>{{ task.title }}</div>
                  <div matLine class="secondary">
                    {{ formatDate(task.dueDate) }} &middot; {{ task.course?.name ?? 'General' }}
                  </div>
                  <span class="status-pill" [attr.data-priority]="task.priority">
                    {{ task.priority | titlecase }}
                  </span>
                </mat-list-item>
              }
            </mat-list>
          }
        </mat-card>
      </section>
    </section>
  `,
  styles: [
    `
      .dashboard {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      header h1 {
        margin-bottom: 0.25rem;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 1rem;
      }

      .charts {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 1.5rem;
      }

      .chart-card,
      .list-card {
        padding: 1.5rem;
      }

      .list-card mat-list-item {
        align-items: center;
      }

      .secondary {
        color: rgba(15, 23, 42, 0.7);
      }

      .status-pill {
        border-radius: 2rem;
        padding: 0.25rem 0.75rem;
        font-size: 0.85rem;
        text-transform: capitalize;
      }

      .status-pill[data-priority='high'] {
        background: rgba(248, 113, 113, 0.2);
        color: #b91c1c;
      }

      .status-pill[data-priority='medium'] {
        background: rgba(251, 191, 36, 0.2);
        color: #92400e;
      }

      .status-pill[data-priority='low'] {
        background: rgba(74, 222, 128, 0.2);
        color: #166534;
      }

      .empty-state {
        margin: 0;
        color: rgba(15, 23, 42, 0.7);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements AfterViewInit, OnDestroy {
  private readonly taskStore = inject(TaskStore);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  // Derived stats for the three dashboard cards.
  protected readonly summary = computed(() => this.buildSummary(this.taskStore.tasks()));
  // Ordered subset of upcoming assignments.
  protected readonly dueSoon = computed(() => this.getDueSoon(this.taskStore.tasks()));
  private readonly chartData = computed(() => this.createChartData(this.taskStore.tasks()));
  private readonly chartRef = viewChild<ElementRef<HTMLCanvasElement>>('statusChart');
  private chartInstance: Chart | null = null;
  private readonly timerService = inject(TaskTimerService);

  constructor() {
    void this.taskStore.load({});
    // Keep the doughnut chart in sync with live task updates.
    effect(() => {
      const data = this.chartData();
      if (this.chartInstance) {
        this.chartInstance.data = data;
        this.chartInstance.update();
      }
    });
  }

  ngAfterViewInit() {
    const canvas = this.chartRef()?.nativeElement;
    if (!canvas) return;
    this.chartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: this.chartData(),
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true }
          }
        }
      }
    });
  }

  ngOnDestroy() {
    this.chartInstance?.destroy();
  }

  protected formatDate(value?: string) {
    if (!value) return 'No due date';
    return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(
      new Date(value)
    );
  }

  protected goToTasks(status: 'open' | 'completed') {
    void this.router.navigate(['/tasks'], { queryParams: { status } });
  }

  protected openStudyDialog() {
    this.dialog.open(TaskTimeDialogComponent, {
      width: '600px',
      maxWidth: '90vw'
    });
  }

  private buildSummary(tasks: readonly Task[]) {
    const open = tasks.filter((task) => task.status !== 'completed');
    const completed = tasks.length - open.length;
    const studyMinutes = tasks.reduce((total, task) => total + (task.completedMinutes ?? 0), 0);
    return {
      openCount: open.length,
      openDescription: open.length ? 'Tasks awaiting action' : 'Everything is complete!',
      completedCount: completed,
      completedDescription:
        completed > 0 ? `${completed} done all time` : 'Complete a task to see it here',
      studyMinutes,
      studyDescription: studyMinutes ? 'Tracked focus time' : 'Track time as you study'
    };
  }

  private getDueSoon(tasks: readonly Task[]) {
    return tasks
      .filter((task) => task.status !== 'completed')
      .filter((task) => daysFromNow(task.dueDate) <= 7)
      .sort((a, b) => daysFromNow(a.dueDate) - daysFromNow(b.dueDate))
      .slice(0, 5);
  }

  private createChartData(tasks: readonly Task[]): ChartData<'doughnut'> {
    const statusBuckets = tasks.reduce(
      (acc, task) => {
        acc[task.status] += 1;
        return acc;
      },
      {
        pending: 0,
        'in-progress': 0,
        completed: 0
      }
    );

    return {
      labels: ['Pending', 'In progress', 'Completed'],
      datasets: [
        {
          data: [
            statusBuckets.pending,
            statusBuckets['in-progress'],
            statusBuckets.completed
          ],
          backgroundColor: ['#f97316', '#facc15', '#22c55e'],
          borderWidth: 0
        }
      ]
    };
  }
}
