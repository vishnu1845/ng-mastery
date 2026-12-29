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
        data: {
          description:
            'Every Angular word the lessons use, A to Z, each explained in a line or two with an example and the lessons that teach it.',
        },
        loadComponent: () => import('./pages/glossary/glossary-index'),
      },
      {
        path: 'glossary/:slug',
        title: glossaryTitle,
        data: { describe: describeTerm },
        loadComponent: () => import('./pages/glossary/glossary-term'),
      },
      {
        path: 'errors',
        title: 'Angular errors',
        data: {
          description:
            'Every Angular error code the lessons run into (NG0100, NG0201 and more): the exact message, the cause, and the broken code next to the fixed one.',
        },
        loadComponent: () => import('./pages/errors/error-index'),
      },
      {
        path: 'errors/:code',
        title: errorTitle,
        data: { describe: describeError },
        loadComponent: () => import('./pages/errors/error-page'),
      },
      {
        path: 'interview',
        title: 'Interview practice',
        data: {
          description:
            'Angular interview questions for every lesson, with short model answers to say out loud. Mark what you knew, revise the rest, and record yourself.',
        },
        loadComponent: () => import('./pages/interview/interview-index'),
      },
      {
        path: 'interview/mock',
        title: 'Mock Angular interview',
        data: {
          mode: 'mock',
          description:
            'A mock Angular interview in your browser: three questions to answer out loud against the clock, then one small task to code. Missed questions come back.',
        },
        loadComponent: () => import('./pages/interview/interview-round'),
      },
      {
        path: 'interview/review',
        title: 'Questions due today | Interview practice',
        data: {
          mode: 'review',
          description:
            'The Angular interview questions you missed, back after 1, 3 and 7 days until you know them.',
        },
        loadComponent: () => import('./pages/interview/interview-round'),
      },
      {
        path: 'interview/:topic',
        title: interviewTitle,
        data: { describe: describeInterview },
        loadComponent: () => import('./pages/interview/interview-topic'),
      },
      {
        path: 'plan',
        title: 'Angular interview study plan',
        data: {
          description:
            'Your Angular interview is in a week or a month? Get a plan for every day: lessons to read, questions to say out loud and one task to code.',
        },
        loadComponent: () => import('./pages/plan/plan-page'),
      },
      {
        path: 'practice',
        title: 'Practice Angular in your browser',
        data: {
          description:
            'Angular coding challenges with the real compiler in your browser: build it, run it, and watch the checks turn green. From a first signal to machine-test tasks.',
        },
        loadComponent: () => import('./pages/practice/practice-index'),
      },
      {
        path: 'practice/:slug',
        title: challengeTitle,
        data: { describe: describeChallenge },
        loadComponent: () => import('./pages/practice/challenge-page'),
      },
      {
        path: 'playground',
        title: 'Angular playground',
        data: {
          description:
            'Write an Angular component and run it in your browser with the real Angular compiler. Nothing to install.',
        },
        loadComponent: () => import('./pages/practice/playground'),
      },
      {
        path: 'about',
        title: 'About this project',
        data: {
          description:
            'How NgMastery is built: one topic registry, prerendered pages, a mock API, and facts that CI measures again on every push.',
        },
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

/** "Star rating | Practice". */
async function challengeTitle(route: ActivatedRouteSnapshot): Promise<string> {
  const { findChallenge } = await import('@practice/challenge-list');
  const challenge = findChallenge(route.paramMap.get('slug') ?? '');
  return `${challenge?.title ?? 'Unknown challenge'} | Practice`;
}

// DESCRIPTIONS: for search results and share cards (see PageTitle)

function describeTerm(route: ActivatedRouteSnapshot): Promise<string> {
  return import('@glossary/glossary-terms').then(
    ({ findTerm }) => findTerm(route.paramMap.get('slug') ?? '')?.short ?? '',
  );
}

function describeError(route: ActivatedRouteSnapshot): Promise<string> {
  return import('@errors/angular-errors').then(({ findError }) => {
    const entry = findError(route.paramMap.get('code') ?? '');
    return entry ? `${entry.code} ${entry.title}: ${entry.summary}` : '';
  });
}

async function describeChallenge(route: ActivatedRouteSnapshot): Promise<string> {
  const { findChallenge } = await import('@practice/challenge-list');
  const challenge = findChallenge(route.paramMap.get('slug') ?? '');
  return challenge
    ? `Angular coding challenge: ${challenge.title}. ${challenge.summary} Write it in your browser, run it with the real Angular compiler, and check it.`
    : '';
}

async function describeInterview(route: ActivatedRouteSnapshot): Promise<string> {
  const topic = TOPICS.find((item) => item.slug === route.paramMap.get('topic'));
  return topic
    ? `${topic.lessons.length} Angular interview questions on ${topic.title}, each with a short model answer to learn and say out loud.`
    : '';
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
