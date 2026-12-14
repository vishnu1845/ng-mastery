import { Component, signal, Type } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { hydrate, ServerOutput } from '../_shared/hydration-sandbox';
import { buildName } from '../_shared/server-html';
import {
  ProfileCard,
  ProfileCardBadNesting,
  ProfileCardOnDiv,
  ProfileCardSelfSkip,
  ProfileCardSkipping,
  SERVER,
} from './profile-card';

/** The first line of an error message (hydration errors are long). */
const firstLine = (error: unknown) =>
  (error instanceof Error ? error.message : String(error)).split('\n')[0];

/** Hydrates a profile card on its server HTML and says which nodes were kept. */
async function attempt(card: Type<unknown>, server: ServerOutput): Promise<string> {
  try {
    const app = await hydrate(card, server);
    try {
      return `no error · <h3> reused: ${app.reused('.name')} · widget host reused: ${app.reused('app-clock-widget')} · widget <p> reused: ${app.reused('.clock')}`;
    } finally {
      app.destroy();
    }
  } catch (error) {
    return `throws ${firstLine(error)}`;
  }
}

/** ngSkipHydration and hydration mismatches, measured in a sandbox app. */
@Component({
  imports: [CaseList],
  selector: 'app-skip-hydration-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './skip-hydration-demo.html',
})
export default class SkipHydrationDemo {
  protected readonly result = signal('');

  // LIVE: hydrate the card with and without ngSkipHydration
  protected async run(skip: boolean): Promise<void> {
    this.result.set('hydrating…');
    this.result.set(
      skip
        ? await attempt(ProfileCardSkipping, SERVER.skipped)
        : await attempt(ProfileCard, SERVER.widget),
    );
  }

  protected readonly cases: Case[] = [
    {
      code: '<app-clock-widget />: its server HTML has a <span> the template does not',
      run: async () => {
        const result = await attempt(ProfileCard, SERVER.widget);
        return `${buildName()} build: ${result.startsWith('throws') ? result : 'no check: the extra <span> just stays'}`;
      },
    },
    {
      code: '<app-clock-widget ngSkipHydration />',
      run: () => attempt(ProfileCardSkipping, SERVER.skipped),
    },
    {
      code: "host: { ngSkipHydration: 'true' } in the widget itself",
      run: () => attempt(ProfileCardSelfSkip, SERVER.skipped),
    },
    {
      code: '<div ngSkipHydration>: not a component host',
      run: async () => {
        const result = await attempt(ProfileCardOnDiv, SERVER.onDiv);
        return `${buildName()} build: ${result.startsWith('throws') ? result : 'no error, the attribute is ignored'}`;
      },
    },
    {
      code: '<table><tr><td>Mikasa</td></tr></table>: no <tbody> in the template',
      run: async () => {
        const parsed = document.createElement('div');
        parsed.innerHTML = SERVER.badNesting.html;
        const result = await attempt(ProfileCardBadNesting, SERVER.badNesting);
        return `the browser parses the server HTML as ${parsed.innerHTML} · ${buildName()} build: ${result.startsWith('throws') ? result : 'no check'}`;
      },
    },
    {
      code: 'ngDevMode.componentsSkippedHydration, before and after the ngSkipHydration case',
      run: async () => {
        const stats = () =>
          (globalThis as { ngDevMode?: { componentsSkippedHydration?: number } }).ngDevMode
            ?.componentsSkippedHydration;
        if (stats() === undefined) return 'production build: ngDevMode is off';
        const before = stats() ?? 0;
        await attempt(ProfileCardSkipping, SERVER.skipped);
        return `development build: +${(stats() ?? 0) - before}`;
      },
    },
  ];
}
