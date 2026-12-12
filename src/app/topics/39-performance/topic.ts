import { Topic } from '@core/models/topic.model';

export const performanceTopic: Topic = {
  id: 39,
  slug: 'performance',
  title: 'Performance Optimization',
  part: 'performance',
  outline: [
    'profiling',
    'web-vitals',
    'bundle-analysis',
    'track',
    'template-calls',
    'virtual-scroll',
    'optimized-image',
    'web-worker',
    'memory-leaks',
    'network-caching',
  ],
  lessons: [
    { slug: 'profiling', title: 'Profiling: find what is slow' },
    { slug: 'web-vitals', title: 'Core Web Vitals: LCP, CLS and INP' },
    { slug: 'bundle-analysis', title: 'Bundle size: budgets, lazy chunks, tree shaking' },
    { slug: 'track', title: '@for track at scale: the cost of rebuilding rows' },
    { slug: 'template-calls', title: 'Method calls in templates vs pure pipes and computed()' },
    { slug: 'virtual-scroll', title: 'Virtual scrolling with the CDK' },
    { slug: 'optimized-image', title: 'Images: NgOptimizedImage' },
    { slug: 'web-worker', title: 'Web workers: heavy work off the main thread' },
    { slug: 'memory-leaks', title: 'Memory leaks: find and fix them' },
    { slug: 'network-caching', title: 'Network: caching, shareReplay and debounce' },
  ],
  content: () => import('./lessons'),
};
