import { ChangeDetectionStrategy, Component, isDevMode, signal } from '@angular/core';
import { ThemeStore } from '@core/theme/theme-store';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
// The same file again, by a relative path instead of the @core alias
import { ThemeStore as SameStore } from '../../../core/theme/theme-store';
import { moduleLog } from './module-log';

// MEASURING

const build = isDevMode() ? 'development build' : 'production build';

/** How many of the scripts this page downloaded contain `text`. */
async function inScripts(text: string): Promise<string> {
  const urls = performance
    .getEntriesByType('resource')
    .map((entry) => entry.name)
    .filter((url) => url.endsWith('.js') || url.endsWith('.mjs'));
  const codes = await Promise.all(
    urls.map((url) => fetch(url).then((response) => response.text())),
  );
  return codes.some((code) => code.includes(text)) ? 'kept' : 'dropped';
}

/** Joined at run time, so this file itself doesn't contain the text it looks for. */
const words = (...parts: string[]) => parts.join(' ');

/** The menu files whose top-level code has run so far. */
const ran = () => (moduleLog.length ? moduleLog.join(', ') : 'none');

@Component({
  selector: 'app-aliases-barrels-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList],
  templateUrl: './aliases-barrels-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class AliasesBarrelsDemo {
  /** The live log: which menu files have run in this page. */
  protected readonly log = signal(ran());

  protected async load(how: 'direct' | 'barrel'): Promise<void> {
    await (how === 'direct' ? import('./direct') : import('./via-barrel'));
    this.log.set(ran());
  }

  protected readonly cases: Case[] = [
    {
      code: "import { misoPrice } from './menu/price' (the file itself), in a fresh page",
      run: async () => {
        const { price } = await import('./direct');
        this.log.set(ran());
        return `misoPrice ${price} · files that ran: ${ran()}`;
      },
    },
    {
      code: "import { misoPrice } from './menu' (the barrel)",
      run: async () => {
        const { price } = await import('./via-barrel');
        this.log.set(ran());
        return `misoPrice ${price} · files that ran: ${ran()}`;
      },
    },
    {
      code: 'Through the barrel, misoLabel is used, secretRecipe() and openKitchen() are not: are they in the downloaded scripts?',
      run: async () => {
        await import('./via-barrel');
        const label = await inScripts(words('Miso ramen', 'for 980 yen'));
        const secret = await inScripts(words('Secret recipe:', 'a pinch of chakra'));
        const kitchen = await inScripts(words('Kitchen', 'open'));
        return `${build}: misoLabel ${label} · secretRecipe ${secret} · openKitchen ${kitchen}`;
      },
    },
    {
      code: "ThemeStore from '@core/theme/theme-store' and from '../../../core/theme/theme-store'",
      run: () => `the same class: ${ThemeStore === SameStore}`,
    },
    {
      code: "cycle/broth.ts imports { brothBase } from './index', and index.ts re-exports broth.ts first",
      run: async () => {
        try {
          const { price } = await import('./via-cycle');
          return `${build}: brothPrice ${price}`;
        } catch (error) {
          return `${(error as Error).name}: ${(error as Error).message}`;
        }
      },
    },
  ];
}
