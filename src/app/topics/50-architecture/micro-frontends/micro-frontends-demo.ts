import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  getPlatform,
  isDevMode,
  VERSION,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { loadRemoteMenu } from '../../43-testing-basics/_shared/lab';
import { MenuHost } from './menu-host';

// MEASURING

const build = isDevMode() ? 'development build' : 'production build';
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The remote, loaded and registered. */
async function remote() {
  const lab = await loadRemoteMenu();
  await lab.defineMenu();
  return lab;
}

/** A <ichiraku-menu> made in code, in a box on the page, removed after the experiment. */
async function withMenu<T>(
  guest: string,
  experiment: (menu: HTMLElement) => Promise<T>,
): Promise<T> {
  await remote();
  const menu = document.createElement('ichiraku-menu');
  menu.setAttribute('guest', guest);
  menu.style.position = 'fixed';
  menu.style.left = '-9999px';
  document.body.append(menu);
  try {
    await wait(50);
    return await experiment(menu);
  } finally {
    menu.remove();
  }
}

const text = (menu: HTMLElement, selector: string) =>
  menu.querySelector(selector)?.textContent?.trim();

@Component({
  selector: 'app-micro-frontends-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, MenuHost],
  templateUrl: './micro-frontends-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class MicroFrontendsDemo {
  protected readonly cases: Case[] = [
    {
      code: 'Loading the remote at run time: import(manifest["remote-menu"]), then defineMenu()',
      run: async () => {
        const seen = new Set(performance.getEntriesByType('resource').map((entry) => entry.name));
        const lab = await remote();
        const files = (
          performance.getEntriesByType('resource') as PerformanceResourceTiming[]
        ).filter((entry) => !seen.has(entry.name) && entry.name.endsWith('.js'));
        const kB = files.reduce((sum, entry) => sum + entry.decodedBodySize, 0) / 1024;
        return `files downloaded: ${files.length} (${Math.round(kB)} kB of JavaScript) · <ichiraku-menu> defined: ${!!customElements.get('ichiraku-menu')} · remote Angular ${lab.remoteAngular.version}`;
      },
    },
    {
      code: "The host's Angular and the remote's: VERSION, ApplicationRef, the platform",
      run: async () => {
        const { remoteAngular } = await remote();
        return `versions: host ${VERSION.full}, remote ${remoteAngular.version} · the same ApplicationRef class: ${remoteAngular.ApplicationRef === ApplicationRef} · the same platform: ${remoteAngular.platform() === getPlatform()}`;
      },
    },
    {
      code: 'isDevMode() in the host and in the remote',
      run: async () =>
        `${build}: host ${isDevMode()} · remote ${(await remote()).remoteAngular.devMode}`,
    },
    {
      code: 'Data in: guest="Goku", then setAttribute("guest", "Sasuke")',
      run: () =>
        withMenu('Goku', async (menu) => {
          const first = text(menu, '.welcome');
          menu.setAttribute('guest', 'Sasuke');
          await wait(50);
          return `"${first}" · then "${text(menu, '.welcome')}"`;
        }),
    },
    {
      code: 'Data out: click "Gyoza" in the remote; listeners on the element and on document',
      run: () =>
        withMenu('Rock Lee', async (menu) => {
          const onElement: string[] = [];
          const onDocument: string[] = [];
          const fromDocument = (event: Event) =>
            onDocument.push(String((event as CustomEvent).detail));
          menu.addEventListener('ordered', (event) =>
            onElement.push(String((event as CustomEvent).detail)),
          );
          document.addEventListener('ordered', fromDocument);
          try {
            [...menu.querySelectorAll('button')]
              .find((button) => button.textContent!.includes('Gyoza'))!
              .click();
            await wait(50);
            const event = new CustomEvent('probe');
            return `on the element: [${onElement}] · on document: [${onDocument}] (bubbles: ${event.bubbles}) · the remote's own count: ${text(menu, '.count')}`;
          } finally {
            document.removeEventListener('ordered', fromDocument);
          }
        }),
    },
    {
      code: 'Two <ichiraku-menu> elements on one page: is state shared?',
      run: () =>
        withMenu('Shikamaru', (first) =>
          withMenu('Itachi', async (second) => {
            first.querySelector('button')!.click();
            first.querySelector('button')!.click();
            await wait(50);
            return `first: ${text(first, '.count')} · second: ${text(second, '.count')} (each element is its own component)`;
          }),
        ),
    },
  ];
}
