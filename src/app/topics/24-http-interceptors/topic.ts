import { Topic } from '@core/models/topic.model';

export const httpInterceptorsTopic: Topic = {
  id: 24,
  slug: 'http-interceptors',
  title: 'HTTP Interceptors',
  part: 'http',
  outline: [
    'auth-token',
    'logging',
    'loader',
    'error-handling',
    'retry',
    'caching',
    'skip-context',
    'execution-order',
    'refresh-token',
    'class-interceptors',
  ],
  lessons: [
    { slug: 'auth-token', title: 'Auth token' },
    { slug: 'logging', title: 'Logging' },
    { slug: 'loader', title: 'Loader / spinner' },
    { slug: 'error-handling', title: 'Global error handling' },
    { slug: 'retry', title: 'Retry' },
    { slug: 'caching', title: 'Caching' },
    { slug: 'skip-context', title: 'Skipping with HttpContext' },
    { slug: 'execution-order', title: 'Execution order' },
    { slug: 'refresh-token', title: 'Refresh token' },
    { slug: 'class-interceptors', title: 'Class interceptors' },
  ],
  content: () => import('./lessons'),
};
