import { Topic } from '@core/models/topic.model';

export const architectureTopic: Topic = {
  id: 50,
  slug: 'architecture',
  title: 'Project Architecture & Best Practices',
  part: 'architecture',
  outline: [
    'this-repo-structure',
    'smart-vs-dumb',
    'style-guide',
    'ngmodule-structure',
    'aliases-barrels',
    'reusable-components',
    'libraries-monorepo',
    'micro-frontends',
    'code-quality',
  ],
  lessons: [
    { slug: 'this-repo-structure', title: 'Folder structure: core, shared and feature folders' },
    {
      slug: 'smart-vs-dumb',
      title: 'Smart and dumb components: containers and presentational parts',
    },
    {
      slug: 'style-guide',
      title: 'The Angular style guide: names, files and what ng generate writes',
    },
    { slug: 'ngmodule-structure', title: 'NgModule apps: core, shared and feature modules' },
    {
      slug: 'aliases-barrels',
      title: 'Path aliases and barrel files: shorter imports, hidden costs',
    },
    {
      slug: 'reusable-components',
      title: 'Designing reusable components: inputs, slots and templates',
    },
    {
      slug: 'libraries-monorepo',
      title: 'Libraries and monorepos: ng g library, public API and workspaces',
    },
    { slug: 'micro-frontends', title: 'Micro-frontends: separate apps, loaded at run time' },
    { slug: 'code-quality', title: 'Code quality: ESLint, Prettier and strict TypeScript' },
  ],
  content: () => import('./lessons'),
};
