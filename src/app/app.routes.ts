import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { AppShell } from '@layout/app-shell/app-shell';
import { topicRoutes } from '@layout/topic-shell/topic-routes';
import { TOPICS } from '@topics/topic-registry';

export const routes: Routes = [
  {
    path: '',
    component: AppShell,
    children: [
      {
        path: '',
        title: 'Angular 22 by live demo',
        loadComponent: () => import('./pages/home/home'),
      },
      {
        path: 'glossary',
        title: 'Glossary',
        loadComponent: () => import('./pages/glossary/glossary-index'),
      },
      {
        path: 'glossary/:slug',
        title: glossaryTitle,
        loadComponent: () => import('./pages/glossary/glossary-term'),
      },
      {
        path: 'errors',
        title: 'Angular errors',
        loadComponent: () => import('./pages/errors/error-index'),
      },
      {
        path: 'errors/:code',
        title: errorTitle,
        loadComponent: () => import('./pages/errors/error-page'),
      },
      {
        path: 'interview',
        title: 'Interview practice',
        loadComponent: () => import('./pages/interview/interview-index'),
      },
      {
        path: 'interview/:topic',
        title: interviewTitle,
        loadComponent: () => import('./pages/interview/interview-topic'),
      },
      {
        path: 'about',
        title: 'About this project',
        loadComponent: () => import('./pages/about/about'),
      },

      // One route per finished lesson, generated from the topic registry
      ...topicRoutes(TOPICS),

      // Prerendered, so the server (and static hosts) can answer unknown URLs with it
      {
        path: '404',
        title: 'Page not found',
        loadComponent: () => import('./pages/not-found/not-found'),
      },

      {
        path: '**',
        title: 'Page not found',
        loadComponent: () => import('./pages/not-found/not-found'),
      },
    ],
  },
];

/** "Routing Basics | Interview practice". */
function interviewTitle(route: ActivatedRouteSnapshot): string {
  const topic = TOPICS.find((item) => item.slug === route.paramMap.get('topic'));
  return `${topic?.title ?? 'Unknown topic'} | Interview practice`;
}

/** "Signal | Glossary". The glossary data loads lazily, only for glossary pages. */
function glossaryTitle(route: ActivatedRouteSnapshot): Promise<string> {
  const slug = route.paramMap.get('slug') ?? '';
  return import('@glossary/glossary-terms').then(
    ({ findTerm }) => `${findTerm(slug)?.term ?? 'Unknown term'} | Glossary`,
  );
}

/** "NG0201 No provider found | Angular errors". The error data loads lazily, only for error pages. */
function errorTitle(route: ActivatedRouteSnapshot): Promise<string> {
  const code = route.paramMap.get('code') ?? '';
  return import('@errors/angular-errors').then(({ findError }) => {
    const entry = findError(code);
    return `${entry ? `${entry.code} ${entry.title}` : code.toUpperCase()} | Angular errors`;
  });
}
