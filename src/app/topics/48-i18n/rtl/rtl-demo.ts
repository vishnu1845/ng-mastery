import { DIR_DOCUMENT, Dir, Direction, Directionality } from '@angular/cdk/bidi';
import { formatNumber, getLocaleDirection, registerLocaleData } from '@angular/common';
import localeAr from '@angular/common/locales/ar';
import localeArEg from '@angular/common/locales/ar-EG';
import {
  ChangeDetectionStrategy,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { DirectionCard, DirectionReader } from './direction-card';

registerLocaleData(localeAr);
registerLocaleData(localeArEg);

// PROBES

const BOX = `
  .box { width: 200px; position: relative; }
  .logical { margin-inline-start: 16px; }
  .physical { margin-left: 16px; }
  .row { display: flex; }
  .pin { position: absolute; inset-inline-start: 0; width: 20px; }
`;

@Component({
  selector: 'app-layout-probe',
  template: `<div class="box" [attr.dir]="dir()">
    <p class="logical">a</p>
    <p class="physical">b</p>
    <div class="row"><span class="first">1</span><span class="second">2</span></div>
    <span class="pin">x</span>
  </div>`,
  styles: BOX,
})
class LayoutProbe {
  readonly dir = signal<Direction>('ltr');
}

@Component({
  selector: 'app-with-dir-probe',
  imports: [Dir, DirectionReader],
  template: `<div dir="rtl"><app-direction-reader /></div>`,
})
class WithDirProbe {}

@Component({
  selector: 'app-plain-dir-probe',
  imports: [DirectionReader],
  template: `<div dir="rtl"><app-direction-reader /></div>`,
})
class PlainDirProbe {}

@Component({
  selector: 'app-dir-change-probe',
  imports: [Dir, DirectionReader],
  template: `<div [dir]="dir()" (dirChange)="changes.push($event)"><app-direction-reader /></div>`,
})
class DirChangeProbe {
  readonly dir = signal<Direction>('ltr');
  readonly changes: Direction[] = [];
}

@Component({
  selector: 'app-auto-probe',
  imports: [Dir, DirectionReader],
  template: `<p dir="auto">مرحبا يا ناروتو</p>
    <div dir="auto"><app-direction-reader /></div>`,
})
class AutoProbe {}

// MEASURING

/** Where an element sits inside its box: its left and right gaps in pixels. */
function gaps(element: Element): string {
  const box = element.closest('.box')!.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  return `left ${Math.round(rect.left - box.left)}, right ${Math.round(box.right - rect.right)}`;
}

/** Intl's direction for a locale (getTextInfo() in newer browsers, textInfo in older ones). */
function intlDirection(locale: string): string {
  const info = new Intl.Locale(locale) as Intl.Locale & {
    getTextInfo?: () => { direction: string };
    textInfo?: { direction: string };
  };
  return (info.getTextInfo?.() ?? info.textInfo)?.direction ?? 'unknown';
}

@Component({
  selector: 'app-rtl-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, DirectionCard],
  templateUrl: './rtl-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class RtlDemo {
  private readonly env = inject(EnvironmentInjector);

  /** Renders the layout probe in one direction and reads one element. */
  private layout(direction: Direction, read: (host: HTMLElement) => string): Promise<string> {
    return measure(LayoutProbe, this.env, ({ instance, ref, host }) => {
      instance.dir.set(direction);
      ref.changeDetectorRef.detectChanges();
      return read(host);
    });
  }

  private both(read: (host: HTMLElement) => string): Promise<string> {
    return Promise.all([this.layout('ltr', read), this.layout('rtl', read)]).then(
      ([ltr, rtl]) => `ltr: ${ltr} · rtl: ${rtl}`,
    );
  }

  private reader(type: Parameters<typeof measure>[0]): Promise<string> {
    return measure(type, this.env, ({ host }) => host.textContent!.trim());
  }

  protected readonly cases: Case[] = [
    {
      code: '<div dir="rtl">: the direction its children get',
      run: () => this.both((host) => getComputedStyle(host.querySelector('.logical')!).direction),
    },
    {
      code: 'margin-inline-start: 16px (logical)',
      run: () => this.both((host) => gaps(host.querySelector('.logical')!)),
    },
    {
      code: 'margin-left: 16px (physical)',
      run: () => this.both((host) => gaps(host.querySelector('.physical')!)),
    },
    {
      code: 'display: flex with two items: where the first one sits',
      run: () =>
        this.both((host) => {
          const first = host.querySelector('.first')!.getBoundingClientRect();
          const second = host.querySelector('.second')!.getBoundingClientRect();
          return first.left < second.left ? 'left of the second' : 'right of the second';
        }),
    },
    {
      code: 'position: absolute; inset-inline-start: 0',
      run: () => this.both((host) => gaps(host.querySelector('.pin')!)),
    },
    {
      code: 'inject(Directionality) under <div dir="rtl">, with Dir imported and without',
      run: async () =>
        `with Dir: ${await this.reader(WithDirProbe)} · without: ${await this.reader(PlainDirProbe)}`,
    },
    {
      code: '[dir]="dir()" from ltr to rtl and back: (dirChange)',
      run: () =>
        measure(DirChangeProbe, this.env, ({ instance, ref }) => {
          for (const value of ['rtl', 'ltr'] as const) {
            instance.dir.set(value);
            ref.changeDetectorRef.detectChanges();
          }
          return `events: ${instance.changes.join(', ') || 'none'}`;
        }),
    },
    {
      code: '<p dir="auto"> with Arabic text: the browser vs the CDK',
      run: () =>
        measure(AutoProbe, this.env, ({ host }) => {
          const browser = getComputedStyle(host.querySelector('p')!).direction;
          const cdk = host.querySelector('div')!.textContent!.trim();
          return `browser: ${browser} · CDK: ${cdk} (navigator.language is ${navigator.language})`;
        }),
    },
    {
      code: 'Root Directionality when <html dir="rtl">, then the attribute changes to ltr',
      run: () => {
        const doc = document.implementation.createHTMLDocument('rtl');
        doc.documentElement.dir = 'rtl';
        const injector = createEnvironmentInjector(
          [{ provide: DIR_DOCUMENT, useValue: doc }, Directionality],
          this.env,
        );
        try {
          const direction = injector.get(Directionality);
          const first = direction.value;
          doc.documentElement.dir = 'ltr';
          return `first read: ${first} · after the change: ${direction.value}`;
        } finally {
          injector.destroy();
        }
      },
    },
    {
      code: "getLocaleDirection() (registered data) and Intl's direction for ar, he, fa, ur, en, ja",
      run: () =>
        `getLocaleDirection('ar'): ${getLocaleDirection('ar')} · Intl: ${['ar', 'he', 'fa', 'ur', 'en', 'ja'].map((locale) => `${locale} ${intlDirection(locale)}`).join(', ')}`,
    },
    {
      code: "{{ 1234.5 | number }} in 'ar' and 'ar-EG', Angular vs Intl",
      run: () =>
        ['ar', 'ar-EG']
          .map(
            (locale) =>
              `${locale}: Angular ${formatNumber(1234.5, locale)}, Intl ${new Intl.NumberFormat(locale).format(1234.5)}`,
          )
          .join(' · '),
    },
  ];
}
