import { Topic } from '@core/models/topic.model';

export const buildCompilationTopic: Topic = {
  id: 41,
  slug: 'build-compilation',
  title: 'Compilation & Build Process',
  part: 'build',
  outline: [
    'build-pipeline',
    'aot-vs-jit',
    'esbuild-vite',
    'output-hashing',
    'budgets',
    'source-maps-hmr',
  ],
  lessons: [
    { slug: 'build-pipeline', title: 'What happens on ng build: the pipeline' },
    { slug: 'aot-vs-jit', title: 'AOT vs JIT: the Ivy compiler' },
    { slug: 'esbuild-vite', title: 'The application builder: esbuild and Vite' },
    { slug: 'output-hashing', title: 'Output files and hashing' },
    { slug: 'budgets', title: 'Budgets: size limits that fail the build' },
    { slug: 'source-maps-hmr', title: 'Source maps and hot module replacement' },
  ],
  content: () => import('./lessons'),
};
