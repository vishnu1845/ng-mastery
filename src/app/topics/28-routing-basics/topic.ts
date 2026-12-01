import { Topic } from '@core/models/topic.model';

export const routingBasicsTopic: Topic = {
  id: 28,
  slug: 'routing-basics',
  title: 'Routing Basics',
  part: 'routing',
  outline: [
    'outlet-and-links',
    'active-links',
    'navigate',
    'redirects-404',
    'child-routes',
    'named-outlets',
    'route-title',
    'router-events',
    'location-strategies',
    'scroll-fragments',
  ],
  lessons: [
    { slug: 'outlet-and-links', title: 'Routes, <router-outlet> & routerLink' },
    { slug: 'active-links', title: 'routerLinkActive & isActive()' },
    { slug: 'navigate', title: 'navigate() vs navigateByUrl()' },
    { slug: 'redirects-404', title: 'Redirects & the 404 page' },
    { slug: 'child-routes', title: 'Child (nested) routes' },
    { slug: 'named-outlets', title: 'Named outlets' },
    { slug: 'route-title', title: 'Route title' },
    { slug: 'router-events', title: 'Router events' },
    { slug: 'location-strategies', title: 'Location strategies & <base href>' },
    { slug: 'scroll-fragments', title: 'Scrolling & #fragments' },
  ],
  content: () => import('./lessons'),
};
