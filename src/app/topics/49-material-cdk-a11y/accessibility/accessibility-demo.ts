import {
  AriaDescriber,
  FocusMonitor,
  FocusTrapFactory,
  InteractivityChecker,
  LiveAnnouncer,
} from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { OrderDesk } from './order-desk';

// PROBES

@Component({
  selector: 'app-elements-probe',
  template: `<div>
    <button type="button">button</button>
    <button type="button" disabled>disabled</button>
    <div class="plain">div</div>
    <div tabindex="0">div tabindex=0</div>
    <div tabindex="-1">div tabindex=-1</div>
    <a>a, no href</a>
    <a href="/">a href</a>
    <input type="hidden" />
    <button type="button" hidden>hidden</button>
  </div>`,
})
class ElementsProbe {}

@Component({
  selector: 'app-trap-probe',
  template: `<button type="button">before</button>
    <div class="trap">
      <button type="button">Yes</button>
      <button type="button">No</button>
    </div>
    <button type="button">after</button>`,
})
class TrapProbe {}

// MEASURING

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** How an element is described in the results: its text, or its tag. */
const label = (element: Element) =>
  element.textContent?.trim() || `<${element.tagName.toLowerCase()} type=hidden>`;

@Component({
  selector: 'app-accessibility-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, OrderDesk],
  templateUrl: './accessibility-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class AccessibilityDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly checker = inject(InteractivityChecker);
  private readonly announcer = inject(LiveAnnouncer);
  private readonly focusMonitor = inject(FocusMonitor);
  private readonly traps = inject(FocusTrapFactory);
  private readonly describer = inject(AriaDescriber);

  protected readonly cases: Case[] = [
    {
      code: '<div (click)> vs <button>: tabIndex, and does .focus() work?',
      run: () =>
        measure(OrderDesk, this.env, ({ host }) => {
          const read = (element: HTMLElement) => {
            element.focus();
            return `tabIndex ${element.tabIndex}, focused ${document.activeElement === element}`;
          };
          return `div: ${read(host.querySelector('.fake-button')!)} · button: ${read(host.querySelector('button')!)}`;
        }),
    },
    {
      code: 'InteractivityChecker: isFocusable() and isTabbable() for 9 elements',
      run: () =>
        measure(ElementsProbe, this.env, ({ host }) => {
          const elements = [...host.querySelector(':scope > div')!.children] as HTMLElement[];
          // isTabbable() assumes the element already passed isFocusable()
          const focusable = elements.filter((element) => this.checker.isFocusable(element));
          const tabbable = focusable.filter((element) => this.checker.isTabbable(element));
          const neither = elements.filter((element) => !focusable.includes(element));
          return `tabbable: ${tabbable.map(label).join(', ')} · focusable, not tabbable: ${focusable
            .filter((element) => !tabbable.includes(element))
            .map(label)
            .join(', ')} · neither: ${neither.map(label).join(', ')}`;
        }),
    },
    {
      code: "liveAnnouncer.announce('Order placed for Naruto'): the live region, at once and 150ms later",
      run: async () => {
        const announced = this.announcer.announce('Order placed for Naruto');
        const region = document.querySelector('.cdk-live-announcer-element')!;
        const first = `"${region.textContent}"`;
        await wait(150);
        await announced;
        const box = region.getBoundingClientRect();
        return `aria-live="${region.getAttribute('aria-live')}", aria-atomic="${region.getAttribute('aria-atomic')}" · at once: ${first} · later: "${region.textContent}" · size ${box.width}×${box.height}px, display ${getComputedStyle(region).display}`;
      },
    },
    {
      code: "announce('Kitchen on fire', 'assertive'), then announce('Fire is out')",
      run: async () => {
        const region = document.querySelector('.cdk-live-announcer-element') ?? null;
        await this.announcer.announce('Kitchen on fire', 'assertive');
        const live = document.querySelector('.cdk-live-announcer-element')!;
        const first = `aria-live="${live.getAttribute('aria-live')}"`;
        await this.announcer.announce('Fire is out');
        return `${first} · then aria-live="${live.getAttribute('aria-live')}" with "${live.textContent}" · one region for both: ${region === null || region === live}`;
      },
    },
    {
      code: "focusMonitor.focusVia(button, 'keyboard' | 'mouse' | 'program'): the classes",
      run: () =>
        measure(OrderDesk, this.env, async ({ host }) => {
          const button = host.querySelector('button')!;
          this.focusMonitor.monitor(button);
          const results: string[] = [];
          try {
            for (const origin of ['keyboard', 'mouse', 'program'] as const) {
              this.focusMonitor.focusVia(button, origin);
              await wait(0);
              results.push(
                `${origin}: ${[...button.classList].filter((name) => name.startsWith('cdk-')).join(' ')}`,
              );
              button.blur();
              await wait(0);
            }
          } finally {
            this.focusMonitor.stopMonitoring(button);
          }
          return results.join(' · ');
        }),
    },
    {
      code: 'focusTrapFactory.create(box): the anchors, focusFirstTabbableElement(), then Tab past the last button',
      run: () =>
        measure(TrapProbe, this.env, ({ host }) => {
          const box = host.querySelector<HTMLElement>('.trap')!;
          const trap = this.traps.create(box);
          try {
            const anchors = host.querySelectorAll('.cdk-focus-trap-anchor');
            trap.focusFirstTabbableElement();
            const first = document.activeElement!.textContent;
            // Tab from "No" lands on the end anchor, which sends focus back to the start
            (anchors[1] as HTMLElement).focus();
            return `anchors: ${anchors.length} (tabindex ${anchors[0].getAttribute('tabindex')}) · first: ${first} · after the last: ${document.activeElement!.textContent}`;
          } finally {
            trap.destroy();
          }
        }),
    },
    {
      code: "ariaDescriber.describe(button, 'Shio is sold out')",
      run: () =>
        measure(OrderDesk, this.env, ({ host }) => {
          const button = host.querySelector('button')!;
          this.describer.describe(button, 'Shio is sold out');
          try {
            const message = document.getElementById(button.getAttribute('aria-describedby')!)!;
            const box = message.parentElement!;
            return `aria-describedby points to: "${message.textContent}" · its box: ${box.className}, a child of <body>: ${box.parentElement === document.body}`;
          } finally {
            this.describer.removeDescription(button, 'Shio is sold out');
          }
        }),
    },
  ];
}
