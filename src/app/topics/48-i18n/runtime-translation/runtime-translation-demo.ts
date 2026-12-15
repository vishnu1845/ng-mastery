import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EnvironmentInjector,
  inject,
  input,
  LOCALE_ID,
  signal,
} from '@angular/core';
import { loadTranslations } from '@angular/localize';
import { createApplication } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { Language, LANGUAGES, resetLanguage, useLanguage } from './languages';
import { OrderCard } from './order-card';

// PROBES: the same messages as the order card, so they share its translations

@Component({ selector: 'app-title-a', template: `<h4 i18n="@@orderTitle">Your order</h4>` })
class TitleProbeA {}

@Component({ selector: 'app-title-b', template: `<h4 i18n="@@orderTitle">Your order</h4>` })
class TitleProbeB {}

@Component({
  selector: 'app-bowls-probe',
  // prettier-ignore
  template: `<p i18n="order size">{bowls(), plural,
    =0 {No bowls yet} =1 {One bowl} other {{{ bowls() }} bowls}}</p>`,
})
class JapaneseBowlsProbe {
  readonly bowls = input(0);
}

@Component({ selector: 'app-empty-probe', template: '' })
class EmptyRoot {}

// MEASURING

const minutes = 8;
const status = () => $localize`:order status:Ready in ${minutes}:minutes: minutes`;

/** Runs `run` with console.warn recorded. */
function warnings(run: () => string): string {
  const seen: string[] = [];
  const original = console.warn;
  console.warn = (...args: unknown[]) => seen.push(args.join(' ').replace(/\n/g, ' '));
  try {
    return `"${run()}" · console.warn: ${seen.length ? seen.map((text) => `"${text}"`).join(', ') : 'nothing'}`;
  } finally {
    console.warn = original;
    resetLanguage();
  }
}

/** The language in the address (?lang=fr), or the source language. */
function languageFromUrl(): Language {
  const asked = inject(ActivatedRoute).snapshot.queryParamMap.get('lang');
  return LANGUAGES.find((item) => item.id === asked)?.id ?? 'en-US';
}

@Component({
  selector: 'app-runtime-translation-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, OrderCard],
  providers: [{ provide: LOCALE_ID, useFactory: languageFromUrl }],
  templateUrl: './runtime-translation-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class RuntimeTranslationDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly languages = LANGUAGES;
  /** The full path: a bare `?lang=fr` link would resolve against `<base href="/">`, the home page. */
  protected readonly path = inject(Router).url.split(/[?#]/)[0];
  protected readonly language = languageFromUrl();
  protected readonly bowls = signal(2);

  constructor() {
    // Before the card exists: its messages are translated when Angular first creates it
    useLanguage(this.language);
    inject(DestroyRef).onDestroy(resetLanguage);
  }

  private read(type: Parameters<typeof measure>[0]): Promise<string> {
    return measure(type, this.env, ({ host }) => host.textContent!.trim());
  }

  protected readonly cases: Case[] = [
    {
      code: "useLanguage('fr'), then $localize`:order status:Ready in ${minutes}:minutes: minutes`",
      run: () => {
        useLanguage('fr');
        const french = status();
        resetLanguage();
        return `"${french}" · after clearTranslations(): "${status()}"`;
      },
    },
    {
      code: 'loadTranslations({}) and a message with no translation',
      run: () =>
        warnings(() => {
          loadTranslations({});
          return $localize`:@@soupOfTheDay:Soup of the day`;
        }),
    },
    {
      code: 'A translation whose placeholder is spelled {$minute}, not {$minutes}',
      run: () =>
        warnings(() => {
          loadTranslations({ '4286811962782233590': 'Prêt dans {$minute} minutes' });
          return status();
        }),
    },
    {
      code: 'French loaded, render A · clear, render A again · render B for the first time',
      run: async () => {
        useLanguage('fr');
        const first = await this.read(TitleProbeA);
        resetLanguage();
        return `A: ${first} · A again: ${await this.read(TitleProbeA)} · B: ${await this.read(TitleProbeB)}`;
      },
    },
    {
      code: "useLanguage('ja'), then the bowls ICU with 0, 1 and 5",
      run: () => {
        useLanguage('ja');
        return measure(JapaneseBowlsProbe, this.env, ({ ref, host }) => {
          const texts = [0, 1, 5].map((count) => {
            ref.setInput('bowls', count);
            ref.changeDetectorRef.detectChanges();
            return host.textContent!.trim();
          });
          return texts.join(' · ');
        }).finally(resetLanguage);
      },
    },
    {
      code: "$localize.locale = 'fr' before createApplication(), then inject(LOCALE_ID)",
      run: async () => {
        $localize.locale = 'fr';
        const app = await createApplication({ providers: [] });
        try {
          const host = document.createElement('div');
          const ref = app.bootstrap(EmptyRoot, host);
          return `new app: ${ref.injector.get(LOCALE_ID)} · this site (already running): ${this.env.get(LOCALE_ID)}`;
        } finally {
          app.destroy();
          resetLanguage();
        }
      },
    },
    {
      code: 'The server HTML of this page: <app-order-card> without withI18nSupport()',
      run: async () => {
        const html = await (await fetch(location.pathname)).text();
        const tag = /<app-order-card[^>]*>/.exec(html)?.[0] ?? 'not found';
        return `${tag.replace(/ _ng(host|content)-[\w-]+=""/g, '')} · ngskiphydration: ${tag.includes('ngskiphydration')}`;
      },
    },
  ];
}
