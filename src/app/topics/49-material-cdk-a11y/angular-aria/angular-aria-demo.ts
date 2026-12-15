import { Listbox, Option } from '@angular/aria/listbox';
import {
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  inject,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { BROTHS, RamenCounter } from './ramen-counter';

// PROBES

@Component({
  selector: 'app-listbox-probe',
  imports: [Listbox, Option],
  template: `<ul
    ngListbox
    [focusMode]="focusMode()"
    [selectionMode]="selectionMode()"
    [multi]="multi()"
    [(value)]="value"
    aria-label="Broth"
  >
    @for (item of broths; track item.id) {
      <li ngOption [value]="item.id" [label]="item.name" [disabled]="!!item.soldOut">
        {{ item.name }}
      </li>
    }
  </ul>`,
})
class ListboxProbe {
  protected readonly broths = BROTHS;
  readonly focusMode = signal<'roving' | 'activedescendant'>('roving');
  readonly selectionMode = signal<'follow' | 'explicit'>('follow');
  readonly multi = signal(false);
  readonly value = signal<string[]>([]);
}

type ListboxSettings = Partial<{
  focusMode: 'roving' | 'activedescendant';
  selectionMode: 'follow' | 'explicit';
  multi: boolean;
}>;

// MEASURING

/** Lets the app's scheduler run (effects create the deferred tab content). */
const settled = () => new Promise((resolve) => setTimeout(resolve, 50));

/** For each panel: inert or not, and whether its content exists. */
function panelState(panels: Element[]): string {
  return `panels ${panels.map((panel) => `${panel.hasAttribute('inert') ? 'inert' : 'shown'}/${panel.children.length ? 'content' : 'empty'}`).join(', ')}`;
}

/** Presses keys on an element, one keydown each, and refreshes the view. */
function press(
  mounted: Mounted<unknown>,
  target: Element,
  keys: string[],
  extra: KeyboardEventInit = {},
): void {
  for (const key of keys) {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...extra }));
    mounted.ref.changeDetectorRef.detectChanges();
  }
}

@Component({
  selector: 'app-angular-aria-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, RamenCounter],
  templateUrl: './angular-aria-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class AngularAriaDemo {
  private readonly env = inject(EnvironmentInjector);

  /** Mounts the listbox probe with some settings, runs `run` with the listbox element. */
  private listbox(
    settings: ListboxSettings,
    run: (listbox: HTMLElement, mounted: Mounted<ListboxProbe>) => string,
  ): Promise<string> {
    // Attached, so Aria's effects run as they do on a real page
    return measure(
      ListboxProbe,
      this.env,
      async (mounted) => {
        const { instance, ref, host } = mounted;
        if (settings.focusMode) instance.focusMode.set(settings.focusMode);
        if (settings.selectionMode) instance.selectionMode.set(settings.selectionMode);
        if (settings.multi) instance.multi.set(true);
        ref.changeDetectorRef.detectChanges();
        await settled();
        return run(host.querySelector('[role="listbox"]')!, mounted);
      },
      { attach: true },
    );
  }

  /** The active option's name and the selected values. */
  private state(listbox: HTMLElement, mounted: Mounted<ListboxProbe>): string {
    const active = listbox.querySelector('[data-active="true"]')?.textContent?.trim() ?? 'none';
    return `active ${active}, value [${mounted.instance.value().join(', ')}]`;
  }

  protected readonly cases: Case[] = [
    {
      code: '<ul ngListbox> with 4 <li ngOption>: what Aria adds',
      run: () =>
        this.listbox({}, (listbox) => {
          const options = [...listbox.querySelectorAll('li')];
          return `listbox: role="${listbox.getAttribute('role')}", aria-orientation="${listbox.getAttribute('aria-orientation')}", aria-multiselectable="${listbox.getAttribute('aria-multiselectable')}", tabindex ${listbox.getAttribute('tabindex')} · options: role="${options[0].getAttribute('role')}", tabindex ${options.map((option) => option.getAttribute('tabindex')).join(' ')}, aria-disabled on Shio: ${options[2].getAttribute('aria-disabled')}`;
        }),
    },
    {
      code: 'ArrowDown, ArrowDown, ArrowDown (selectionMode "follow", the default)',
      run: () =>
        this.listbox({}, (listbox, mounted) => {
          const steps: string[] = [];
          for (let i = 0; i < 3; i++) {
            press(mounted, listbox, ['ArrowDown']);
            steps.push(this.state(listbox, mounted));
          }
          return steps.join(' → ');
        }),
    },
    {
      code: 'Home, then ArrowUp (wrap: true), then ArrowDown',
      run: () =>
        this.listbox({}, (listbox, mounted) => {
          press(mounted, listbox, ['Home']);
          const home = this.state(listbox, mounted);
          press(mounted, listbox, ['ArrowUp']);
          const up = this.state(listbox, mounted);
          press(mounted, listbox, ['ArrowDown']);
          return `Home: ${home} · ArrowUp: ${up} · ArrowDown: ${this.state(listbox, mounted)}`;
        }),
    },
    {
      code: 'selectionMode "explicit": ArrowDown, then Space',
      run: () =>
        this.listbox({ selectionMode: 'explicit' }, (listbox, mounted) => {
          press(mounted, listbox, ['ArrowDown']);
          const moved = this.state(listbox, mounted);
          press(mounted, listbox, [' ']);
          return `ArrowDown: ${moved} · Space: ${this.state(listbox, mounted)}`;
        }),
    },
    {
      code: 'Typing "t", then "m" right after it (typeahead)',
      run: () =>
        this.listbox({}, (listbox, mounted) => {
          press(mounted, listbox, ['t']);
          const t = this.state(listbox, mounted);
          press(mounted, listbox, ['m']);
          return `"t": ${t} · "m": ${this.state(listbox, mounted)}`;
        }),
    },
    {
      code: 'focusMode "roving" vs "activedescendant": tabindex and aria-activedescendant after one ArrowDown',
      run: async () => {
        const read = (listbox: HTMLElement, mounted: Mounted<ListboxProbe>) => {
          press(mounted, listbox, ['ArrowDown']);
          const id = listbox.getAttribute('aria-activedescendant');
          const pointsTo = id ? document.getElementById(id)?.textContent?.trim() : 'nothing';
          const options = [...listbox.querySelectorAll('li')].map((li) =>
            li.getAttribute('tabindex'),
          );
          return `listbox tabindex ${listbox.getAttribute('tabindex')}, options ${options.join(' ')}, aria-activedescendant → ${pointsTo}`;
        };
        return `roving: ${await this.listbox({}, read)} · activedescendant: ${await this.listbox({ focusMode: 'activedescendant' }, read)}`;
      },
    },
    {
      code: 'multi + explicit: Space, ArrowDown, Space, then Ctrl+A',
      run: () =>
        this.listbox({ multi: true, selectionMode: 'explicit' }, (listbox, mounted) => {
          press(mounted, listbox, [' ', 'ArrowDown', ' ']);
          const two = this.state(listbox, mounted);
          press(mounted, listbox, ['a'], { ctrlKey: true });
          return `${two} · Ctrl+A: ${this.state(listbox, mounted)}`;
        }),
    },
    {
      code: 'Headless: the styles an option gets from Aria',
      run: () =>
        this.listbox({}, (listbox) => {
          const option = listbox.querySelector('li')!;
          const style = getComputedStyle(option);
          return `classes: "${option.className}" · display: ${style.display}, cursor: ${style.cursor}, background: ${style.backgroundColor} · hooks to style: ${[
            ...option.attributes,
          ]
            .map((attribute) => attribute.name)
            .filter((name) => /^(aria|data)-/.test(name))
            .join(', ')}`;
        }),
    },
    {
      code: 'Tabs: the links between tab and panel, and what each panel holds',
      run: () =>
        measure(
          RamenCounter,
          this.env,
          async ({ host }) => {
            await settled();
            const tabs = [...host.querySelectorAll('[role="tab"]')];
            const panels = [...host.querySelectorAll('[role="tabpanel"]')];
            const linked = tabs.every(
              (tab, index) =>
                tab.getAttribute('aria-controls') === panels[index].id &&
                panels[index].getAttribute('aria-labelledby') === tab.id,
            );
            return `aria-selected ${tabs.map((tab) => tab.getAttribute('aria-selected')).join(' ')} · aria-controls ⇄ aria-labelledby all linked: ${linked} · ${panelState(panels)}`;
          },
          { attach: true },
        ),
    },
    {
      code: 'Tabs: ArrowRight on the tab list, twice',
      run: () =>
        measure(
          RamenCounter,
          this.env,
          async (mounted) => {
            const { host, instance } = mounted;
            const list = host.querySelector('[role="tablist"]')!;
            const panels = [...host.querySelectorAll('[role="tabpanel"]')];
            const steps: string[] = [];
            for (let i = 0; i < 2; i++) {
              list.dispatchEvent(
                new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
              );
              await settled();
              steps.push(`selected ${instance.tab()}: ${panelState(panels)}`);
            }
            return steps.join(' · ');
          },
          { attach: true },
        ),
    },
  ];
}
