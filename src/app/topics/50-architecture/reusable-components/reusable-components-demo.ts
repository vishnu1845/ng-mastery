import {
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  inject,
  input,
  isDevMode,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { UiList } from './ui-list';
import { UiPanel } from './ui-panel';

// PROBES

@Component({
  selector: 'app-flags-probe',
  imports: [UiPanel],
  template: `
    <app-ui-panel collapsible />
    <app-ui-panel collapsible="false" />
    <app-ui-panel />
  `,
})
class FlagsProbe {}

@Component({ selector: 'app-tag', template: '{{ label() }}' })
class Tag {
  readonly label = input.required<string>();
}

@Component({
  selector: 'app-slots-probe',
  imports: [UiPanel],
  template: `
    <app-ui-panel>
      <h4 panel-title>Naruto's order</h4>
      <p>Miso ramen, extra chashu</p>
      <button type="button" panel-actions>Serve</button>
    </app-ui-panel>
    <app-ui-panel>
      <h4 panel-title>Goku's order</h4>
      <p>Tonkotsu ramen</p>
    </app-ui-panel>
  `,
})
class SlotsProbe {}

@Component({
  selector: 'app-model-probe',
  imports: [UiPanel],
  template: `<app-ui-panel collapsible [(open)]="open"><p>body</p></app-ui-panel>`,
})
class ModelProbe {
  readonly open = signal(true);
}

@Component({
  selector: 'app-list-probe',
  imports: [UiList],
  template: `
    <app-ui-list class="plain" [items]="names" />
    <app-ui-list class="custom" [items]="names" [row]="numbered" />
    <ng-template #numbered let-name let-i="index">{{ i + 1 }}. {{ name }}</ng-template>
  `,
})
class ListProbe {
  protected readonly names = ['Naruto', 'Sakura', 'Sasuke'];
}

@Component({
  selector: 'app-theme-probe',
  imports: [UiPanel],
  template: `
    <app-ui-panel />
    <app-ui-panel tone="warn" />
    <app-ui-panel style="--panel-accent: rgb(220, 38, 38)" />
  `,
})
class ThemeProbe {}

// MEASURING

/** Production builds keep only the error code; development builds add the message. */
const build = isDevMode() ? 'development build' : 'production build';

const texts = (host: HTMLElement, selector: string) =>
  [...host.querySelectorAll(selector)].map((element) => element.textContent!.trim());

@Component({
  selector: 'app-reusable-components-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, UiPanel, UiList],
  templateUrl: './reusable-components-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class ReusableComponentsDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly open = signal(true);
  protected readonly orders = ['Miso (Naruto)', 'Shoyu (Sakura)', 'Tonkotsu (Goku)'];

  protected readonly cases: Case[] = [
    {
      code: 'collapsible = input(false, { transform: booleanAttribute }): <x collapsible>, collapsible="false", nothing',
      run: () =>
        measure(FlagsProbe, this.env, ({ host }) => {
          const toggles = [...host.querySelectorAll('app-ui-panel')].map(
            (panel) => !!panel.querySelector('.toggle'),
          );
          return `collapsible: ${toggles[0]} · collapsible="false": ${toggles[1]} · no attribute: ${toggles[2]}`;
        }),
    },
    {
      code: 'label = input.required<string>(), and Tag created in code with no setInput()',
      run: () =>
        measure(Tag, this.env, () => 'rendered').catch(
          (error: Error) => `${build}: ${error.message.split(' Find more')[0]}`,
        ),
    },
    {
      code: 'Slots: [panel-title], the default slot, and [panel-actions] with fallback content',
      run: () =>
        measure(SlotsProbe, this.env, ({ host }) => {
          const [naruto, goku] = [...host.querySelectorAll('app-ui-panel')];
          const read = (panel: Element) =>
            `title "${panel.querySelector('header')!.textContent!.trim()}", body "${panel.querySelector('.body')!.textContent!.trim()}", footer "${panel.querySelector('footer')!.textContent!.trim()}"`;
          return `Naruto: ${read(naruto)} · Goku: ${read(goku)}`;
        }),
    },
    {
      code: '[(open)]="open" on the panel, then a click on its Hide button',
      run: () =>
        measure(ModelProbe, this.env, (mounted) => {
          mounted.host.querySelector<HTMLButtonElement>('.toggle')!.click();
          mounted.ref.changeDetectorRef.detectChanges();
          return `the parent's open(): ${mounted.instance.open()} · body shown: ${!!mounted.host.querySelector('.body')} · button says: ${mounted.host.querySelector('.toggle')!.textContent!.trim()}`;
        }),
    },
    {
      code: 'UiList without a row template, and with [row]="numbered"',
      run: () =>
        measure(ListProbe, this.env, ({ host }) => {
          return `default: ${texts(host, '.plain li').join(', ')} · custom: ${texts(host, '.custom li').join(', ')}`;
        }),
    },
    {
      code: 'The accent border: default, tone="warn", and style="--panel-accent: rgb(220, 38, 38)"',
      run: () =>
        measure(ThemeProbe, this.env, ({ host }) =>
          [...host.querySelectorAll('app-ui-panel')]
            .map(
              (panel) =>
                `${panel.className || '(no class)'}: ${getComputedStyle(panel).borderLeftColor}`,
            )
            .join(' · '),
        ),
    },
  ];
}
