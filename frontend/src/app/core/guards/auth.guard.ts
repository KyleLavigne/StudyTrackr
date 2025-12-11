import { CanMatchFn, Router, UrlSegment } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStore } from '../stores/auth.store';

const buildSegmentUrl = (segments: readonly UrlSegment[]) => `/${segments.map((segment) => segment.path).join('/')}`;

export const authGuard: CanMatchFn = (_route, segments) => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  if (authStore.isAuthenticated()) {
    return true;
  }

  const url = buildSegmentUrl(segments);
  return router.createUrlTree(['/login'], { queryParams: { redirectTo: url } });
};
