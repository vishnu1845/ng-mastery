import { Topic } from '@core/models/topic.model';

export const whatsNewTopic: Topic = {
  id: 51,
  slug: 'whats-new',
  title: "What's New: Angular v16 → v22 & Migrations",
  part: 'architecture',
  outline: [
    'version-timeline',
    'migrations',
    'upgrade-old-app',
    'standalone-migration',
    'zoneless-migration',
    'ai-tooling',
  ],
  lessons: [
    { slug: 'version-timeline', title: 'Angular v16 to v22: what each version brought' },
    { slug: 'migrations', title: 'Migration schematics: ng generate @angular/core:…' },
    {
      slug: 'upgrade-old-app',
      title: 'Upgrading an old app: one major version at a time with ng update',
    },
    { slug: 'standalone-migration', title: 'NgModule to standalone: the three-step migration' },
    { slug: 'zoneless-migration', title: 'Zone.js to zoneless: what breaks and how to fix it' },
    { slug: 'ai-tooling', title: 'AI tooling: ng mcp and ng new --ai-config' },
  ],
  content: () => import('./lessons'),
};
