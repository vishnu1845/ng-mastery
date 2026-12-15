import {
  Component,
  EnvironmentInjector,
  inject,
  isDevMode,
  SecurityContext,
  signal,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { hits, PAYLOADS, resetHits, waitFor } from '../_shared/attack';
import { RawBindings, RawFrame } from './trust-tests';
import { PLAYER, VideoEmbed } from './video-embed';

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** DomSanitizer: sanitize a value yourself, or mark it as trusted (and own the risk). */
@Component({
  imports: [CaseList],
  selector: 'app-dom-sanitizer-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/security-lesson.scss',
  ],
  templateUrl: './dom-sanitizer-demo.html',
})
export default class DomSanitizerDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly build = isDevMode() ? 'development' : 'production';
  protected readonly url = signal(`${PLAYER}aqz-KE-bpKQ`);
  protected readonly decision = signal('');

  /** What VideoEmbed renders for a URL (off-screen, so no video loads). */
  private embed(url: string): Promise<string> {
    return measure(VideoEmbed, this.env, async ({ ref, host, settle }) => {
      ref.setInput('url', url);
      await settle();
      const frame = host.querySelector('iframe');
      return frame
        ? `iframe src="${frame.getAttribute('src')}"`
        : (host.querySelector('.refused')?.textContent ?? '');
    });
  }

  protected async check(): Promise<void> {
    this.decision.set(await this.embed(this.url()));
  }

  /** Binds `value` to an iframe's [src] and reports the src or the error. */
  private frame(value: unknown): Promise<string> {
    return measure(RawFrame, this.env, async ({ ref, host, settle }) => {
      try {
        ref.setInput('src', value);
        await settle();
        return `src="${host.querySelector('iframe')?.getAttribute('src')}"`;
      } catch (error) {
        return `threw: ${message(error)}`;
      }
    });
  }

  /** Binds values to [href] and [innerHTML] and reports what reached the DOM. */
  private bindings(href: unknown, html: unknown): Promise<string> {
    return measure(RawBindings, this.env, async ({ ref, host, settle }) => {
      try {
        ref.setInput('href', href);
        ref.setInput('html', html);
        await settle();
        return host.querySelector('div')!.innerHTML;
      } catch (error) {
        return `threw: ${message(error)}`;
      }
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'iframe [src]="\'/security/player.html\'": a plain string',
      run: async () => `${this.build} build: ${await this.frame('/security/player.html')}`,
    },
    {
      code: 'iframe [src]="sanitizer.bypassSecurityTrustResourceUrl(url)"',
      run: () => this.frame(this.sanitizer.bypassSecurityTrustResourceUrl('/security/player.html')),
    },
    {
      code: 'sanitizer.sanitize(SecurityContext.HTML, the image payload)',
      run: () => `${this.sanitizer.sanitize(SecurityContext.HTML, PAYLOADS.image)}`,
    },
    {
      code: "sanitizer.sanitize(SecurityContext.URL, 'javascript:…')",
      run: () => `${this.sanitizer.sanitize(SecurityContext.URL, PAYLOADS.link)}`,
    },
    {
      code: '[innerHTML]="sanitizer.bypassSecurityTrustHtml(the image payload)"',
      run: async () => {
        resetHits();
        const html = await this.bindings(
          'https://example.com',
          this.sanitizer.bypassSecurityTrustHtml(PAYLOADS.image),
        );
        await waitFor(() => hits() > 0);
        return `in the DOM: ${html} · scripts that ran: ${hits()}`;
      },
    },
    {
      code: '[href]="sanitizer.bypassSecurityTrustHtml(\'https://…\')": the wrong kind of trust',
      run: () => this.bindings(this.sanitizer.bypassSecurityTrustHtml('https://example.com'), 'Hi'),
    },
    {
      code: "sanitizer.sanitize(SecurityContext.SCRIPT, 'alert(1)')",
      run: () => {
        try {
          return `returned: ${this.sanitizer.sanitize(SecurityContext.SCRIPT, 'alert(1)')}`;
        } catch (error) {
          return `${this.build} build: threw: ${message(error)}`;
        }
      },
    },
    {
      code: 'VideoEmbed: a player URL, then another site',
      run: async () =>
        `${await this.embed(`${PLAYER}aqz-KE-bpKQ`)} · ${await this.embed('https://evil.test/embed/aqz-KE-bpKQ')}`,
    },
  ];
}
