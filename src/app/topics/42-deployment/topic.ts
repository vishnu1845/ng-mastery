import { Topic } from '@core/models/topic.model';

export const deploymentTopic: Topic = {
  id: 42,
  slug: 'deployment',
  title: 'Environments, Build Configs & Deployment',
  part: 'build',
  outline: [
    'build-configs',
    'runtime-config',
    'base-href',
    'hosting-spa-fallback',
    'ci-cd',
    'pwa-service-worker',
  ],
  lessons: [
    { slug: 'build-configs', title: 'Build configurations and environment files' },
    { slug: 'runtime-config', title: 'Runtime config: one build, many servers' },
    { slug: 'base-href', title: 'Base href: deploying to a sub-folder' },
    { slug: 'hosting-spa-fallback', title: 'Hosting and the SPA fallback' },
    { slug: 'ci-cd', title: 'CI/CD: lint, test, build, deploy' },
    { slug: 'pwa-service-worker', title: 'Service worker: offline and updates' },
  ],
  content: () => import('./lessons'),
};
