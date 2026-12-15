import {
  afterNextRender,
  Component,
  DestroyRef,
  EnvironmentInjector,
  inject,
  isDevMode,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { hits, PAYLOADS, resetHits, waitFor } from '../_shared/attack';
import { CommentPreview } from './comment-preview';

interface Rendered {
  text: string;
  textHtml: string;
  html: string;
  href: string | null;
}

/** XSS: Angular escapes interpolation and sanitizes [innerHTML] and [href]. */
@Component({
  imports: [CaseList, CommentPreview],
  selector: 'app-xss-sanitization-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/security-lesson.scss',
  ],
  templateUrl: './xss-sanitization-demo.html',
})
export default class XssSanitizationDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly build = isDevMode() ? 'development' : 'production';
  protected readonly payloads = PAYLOADS;
  protected readonly comment = signal<string>(PAYLOADS.bold);
  protected readonly website = signal('https://example.com');
  protected readonly ran = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);
    // the live preview renders the payload for real: count what it managed to run (browser only)
    afterNextRender(() => {
      resetHits();
      const timer = setInterval(() => this.ran.set(hits()), 200);
      destroyRef.onDestroy(() => clearInterval(timer));
    });
  }

  /** Renders a comment off-screen and reads what ended up in the DOM. */
  private render(comment: string, website = 'https://example.com'): Promise<Rendered> {
    return measure(CommentPreview, this.env, async ({ ref, host, settle }) => {
      ref.setInput('comment', comment);
      ref.setInput('website', website);
      await settle();
      const text = host.querySelector('.as-text')!;
      return {
        text: text.textContent ?? '',
        textHtml: text.innerHTML,
        html: host.querySelector('.as-html')!.innerHTML,
        href: host.querySelector('.as-link')!.getAttribute('href'),
      };
    });
  }

  /** Runs `body` and collects what Angular printed with console.warn. */
  private async warnings(body: () => Promise<unknown>): Promise<string[]> {
    const seen: string[] = [];
    const original = console.warn;
    console.warn = (...args: unknown[]) => seen.push(args.map(String).join(' '));
    try {
      await body();
    } finally {
      console.warn = original;
    }
    return seen;
  }

  protected readonly cases: Case[] = [
    {
      code: '{{ comment }} with "<b>Mikasa</b> was here"',
      run: async () => {
        const { text, textHtml } = await this.render(PAYLOADS.bold);
        return `on screen: ${text} · in the DOM: ${textHtml}`;
      },
    },
    {
      code: '[innerHTML]="comment" with "<b>Mikasa</b> was here"',
      run: async () => `in the DOM: ${(await this.render(PAYLOADS.bold)).html}`,
    },
    {
      code: '[innerHTML] with <img src=… onerror="…">',
      run: async () => {
        resetHits();
        const { html } = await this.render(PAYLOADS.image);
        await waitFor(() => hits() > 0, 800);
        return `in the DOM: ${html} · scripts that ran: ${hits()}`;
      },
    },
    {
      code: '[innerHTML] with <script>…</script>Hello',
      run: async () => {
        resetHits();
        const { html } = await this.render(PAYLOADS.script);
        return `in the DOM: ${html} · scripts that ran: ${hits()}`;
      },
    },
    {
      code: '[innerHTML] with id, class, style and a link',
      run: async () => {
        const { html } = await this.render(
          '<p id="top" class="note" style="color: red">Hi <a href="https://example.com" target="_blank">link</a></p>',
        );
        return `in the DOM: ${html}`;
      },
    },
    {
      code: '[href]="website" with "javascript:…"',
      run: async () => {
        resetHits();
        const { href } = await this.render(PAYLOADS.bold, PAYLOADS.link);
        return `href: ${href}`;
      },
    },
    {
      code: 'console.warn while sanitizing the image and the javascript: link',
      run: async () => {
        const seen = await this.warnings(() => this.render(PAYLOADS.image, PAYLOADS.link));
        return `${this.build} build: ${seen.length} warnings${seen.length ? ` · ${seen.map((line) => line.split(' (see')[0].split(', see')[0]).join(' · ')}` : ''}`;
      },
    },
    {
      code: 'No Angular: element.innerHTML = the image payload',
      run: async () => {
        resetHits();
        const box = document.createElement('div');
        box.innerHTML = PAYLOADS.image;
        const ran = await waitFor(() => hits() > 0);
        return `the browser loaded the image, it failed, onerror ran: ${ran} · scripts that ran: ${hits()}`;
      },
    },
  ];
}
