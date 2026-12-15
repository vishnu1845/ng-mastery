import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  isDevMode,
  viewChild,
} from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterFeatures,
  withComponentInputBinding,
  withViewTransitions,
} from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox, Sandbox, sandbox } from '../../28-routing-basics/_shared/sandbox';
import { DISH_ROUTES, dishTransitions } from './dish-routes';

type StartViewTransition = Document['startViewTransition'];

/** Counts document.startViewTransition() calls until restore(). `missing` acts like an old browser. */
function watchTransitions(missing = false) {
  const transitions: ViewTransition[] = [];
  const original = document.startViewTransition;
  const spy = function (this: Document, update?: Parameters<StartViewTransition>[0]) {
    const transition = original.call(document, update);
    transitions.push(transition);
    return transition;
  } as StartViewTransition;
  Object.defineProperty(document, 'startViewTransition', {
    value: missing ? undefined : spy,
    configurable: true,
    writable: true,
  });
  return {
    transitions,
    restore: () => delete (document as { startViewTransition?: unknown }).startViewTransition,
  };
}

/** Runs an experiment in a sandbox app with the dish routes, counting transitions. */
async function withDishes(
  features: RouterFeatures[],
  run: (box: Sandbox, transitions: ViewTransition[]) => Promise<string>,
  missing = false,
): Promise<string> {
  const watch = watchTransitions(missing);
  try {
    return await inSandbox(DISH_ROUTES, (box) => run(box, watch.transitions), {
      features: [withComponentInputBinding(), ...features],
    });
  } finally {
    watch.restore();
  }
}

const page = (box: Sandbox) => box.host.querySelector('.page')?.textContent?.trim();

/** Navigates, then waits until the transition's animation is over too. */
async function goAndFinish(
  box: Sandbox,
  transitions: ViewTransition[],
  url: string,
): Promise<void> {
  // the first navigation's transition may still run: a new one would skip it
  await Promise.allSettled(transitions.map((transition) => transition.finished));
  await box.go(url);
  await Promise.allSettled(transitions.map((transition) => transition.finished));
}

/** "/dish/2": the URL of the deepest route. */
function pathOf(snapshot: ActivatedRouteSnapshot): string {
  let leaf = snapshot;
  while (leaf.firstChild) leaf = leaf.firstChild;
  return '/' + leaf.pathFromRoot.flatMap((route) => route.url.map(String)).join('/');
}

/** Counts console.error calls while `run` is running. */
async function countErrors<T>(run: () => Promise<T>): Promise<[T, number]> {
  const original = console.error;
  let count = 0;
  console.error = () => count++;
  try {
    return [await run(), count];
  } finally {
    console.error = original;
  }
}

const build = isDevMode() ? 'development' : 'production';

@Component({
  selector: 'app-view-transitions-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList],
  templateUrl: './view-transitions-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class ViewTransitionsDemo {
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(async () => {
      const box = await sandbox(DISH_ROUTES, {
        features: [withComponentInputBinding(), dishTransitions],
      });
      this.stage().nativeElement.append(box.host);
      destroyRef.onDestroy(() => box.destroy());
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'provideRouter(routes): start, then go to /dish/2 and back',
      run: () =>
        withDishes([], async (box, transitions) => {
          await goAndFinish(box, transitions, '/dish/2');
          await goAndFinish(box, transitions, '/');
          return `startViewTransition() calls: ${transitions.length}`;
        }),
    },
    {
      code: 'provideRouter(routes, withViewTransitions()): the same',
      run: () =>
        withDishes([withViewTransitions()], async (box, transitions) => {
          await goAndFinish(box, transitions, '/dish/2');
          await goAndFinish(box, transitions, '/');
          return `startViewTransition() calls: ${transitions.length} (the first navigation too)`;
        }),
    },
    {
      code: 'withViewTransitions({ skipInitialTransition: true }): the same',
      run: () =>
        withDishes(
          [withViewTransitions({ skipInitialTransition: true })],
          async (box, transitions) => {
            await goAndFinish(box, transitions, '/dish/2');
            await goAndFinish(box, transitions, '/');
            return `startViewTransition() calls: ${transitions.length}`;
          },
        ),
    },
    {
      code: 'onViewTransitionCreated: ({ transition, from, to }) => …',
      run: () => {
        const seen: string[] = [];
        const feature = withViewTransitions({
          skipInitialTransition: true,
          onViewTransitionCreated: ({ transition, from, to }) => {
            seen.push(
              `${pathOf(from)} → ${pathOf(to)}, a ViewTransition: ${transition instanceof ViewTransition}`,
            );
          },
        });
        return withDishes([feature], async (box, transitions) => {
          await goAndFinish(box, transitions, '/dish/3');
          await goAndFinish(box, transitions, '/');
          return seen.join(' · ');
        });
      },
    },
    {
      code: 'what the screen shows during the transition',
      run: () =>
        withDishes(
          [withViewTransitions({ skipInitialTransition: true })],
          async (box, transitions) => {
            const going = box.router.navigateByUrl('/dish/2');
            await new Promise((resolve) => setTimeout(resolve));
            const transition = transitions[0];
            const before = page(box);
            await transition.updateCallbackDone;
            const updated = page(box);
            const start = performance.now();
            await transition.finished;
            const ms = performance.now() - start;
            await going;
            const length =
              ms >= 150 && ms < 600 ? 'about 250 ms (the browser default)' : `${Math.round(ms)} ms`;
            return `when it starts: ${before} · updateCallbackDone: ${updated} · finished after ${length}`;
          },
        ),
    },
    {
      code: 'transition.skipTransition() in onViewTransitionCreated',
      run: () => {
        const feature = withViewTransitions({
          skipInitialTransition: true,
          onViewTransitionCreated: ({ transition }) => transition.skipTransition(),
        });
        return withDishes([feature], async (box, transitions) => {
          const [done, errors] = await countErrors(async () => {
            const resolved = await box.go('/dish/2');
            await Promise.allSettled([transitions[0].ready, transitions[0].finished]);
            return resolved;
          });
          return `navigation resolved: ${done} · screen: ${page(box)} · ${build} build: console.error calls: ${errors}`;
        });
      },
    },
    {
      code: 'a second navigation while the first transition still runs',
      run: () =>
        withDishes(
          [withViewTransitions({ skipInitialTransition: true })],
          async (box, transitions) => {
            const [, errors] = await countErrors(async () => {
              await box.go('/dish/2');
              await box.go('/dish/3');
              await Promise.allSettled(transitions.flatMap((t) => [t.ready, t.finished]));
            });
            const first = await transitions[0].ready.then(
              () => 'ran',
              (error: Error) => `skipped (${error.name})`,
            );
            return `transitions: ${transitions.length} · the first one: ${first} · screen: ${page(box)} · ${build} build: console.error calls: ${errors}`;
          },
        ),
    },
    {
      code: 'a browser without document.startViewTransition',
      run: () =>
        withDishes(
          [withViewTransitions()],
          async (box, transitions) => {
            const done = await box.go('/dish/2');
            return `navigation resolved: ${done} · screen: ${page(box)} · transitions: ${transitions.length}`;
          },
          true,
        ),
    },
  ];
}
