import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home.component').then((c) => c.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then((c) => c.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register.component').then((c) => c.RegisterComponent)
  },
  {
    path: '',
    canMatch: [authGuard],
    loadComponent: () => import('./features/layout/shell.component').then((c) => c.ShellComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((c) => c.DashboardComponent)
      },
      {
        path: 'courses',
        loadComponent: () =>
          import('./features/courses/course-manager.component').then((c) => c.CourseManagerComponent)
      },
      {
        path: 'tasks',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/tasks/task-list.component').then((c) => c.TaskListComponent)
          },
          {
            path: 'new',
            loadComponent: () =>
              import('./features/tasks/task-editor.component').then((c) => c.TaskEditorComponent)
          },
          {
            path: ':id/edit',
            loadComponent: () =>
              import('./features/tasks/task-editor.component').then((c) => c.TaskEditorComponent)
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/tasks/task-detail.component').then((c) => c.TaskDetailComponent)
          }
        ]
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' }
    ]
  },
  { path: '**', redirectTo: '' }
];
