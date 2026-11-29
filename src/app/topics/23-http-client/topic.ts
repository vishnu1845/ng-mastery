import { Topic } from '@core/models/topic.model';

export const httpClientTopic: Topic = {
  id: 23,
  slug: 'http-client',
  title: 'HttpClient & API Calls',
  part: 'http',
  outline: [
    'provide-http-client',
    'crud',
    'api-service',
    'params-headers',
    'full-response',
    'errors',
    'upload-progress',
    'http-context',
    'real-api',
    'cors-proxy',
  ],
  lessons: [
    { slug: 'provide-http-client', title: 'provideHttpClient()' },
    { slug: 'crud', title: 'GET, POST, PUT, PATCH, DELETE' },
    { slug: 'api-service', title: 'API service' },
    { slug: 'params-headers', title: 'Params & headers' },
    { slug: 'full-response', title: 'Full response & events' },
    { slug: 'errors', title: 'HTTP errors' },
    { slug: 'upload-progress', title: 'Upload & download progress' },
    { slug: 'http-context', title: 'HttpContext' },
    { slug: 'real-api', title: 'A real API' },
    { slug: 'cors-proxy', title: 'CORS & the dev proxy' },
  ],
  content: () => import('./lessons'),
};
