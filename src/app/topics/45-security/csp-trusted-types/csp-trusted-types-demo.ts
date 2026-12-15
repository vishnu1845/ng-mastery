import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  CSP_NONCE,
  signal,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { cspFrame, hashOf } from './csp-frame';

// errors thrown inside the frame come from its own window, so `instanceof Error` is false here
const message = (error: unknown) => (error as Error).message ?? String(error);
const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
const SCRIPT = 'window.ran = true';

/** Runs `body` against a fresh frame with `policy`, and always removes the frame. */
async function inFrame(
  policy: string,
  body: (frame: Awaited<ReturnType<typeof cspFrame>>) => Promise<string> | string,
) {
  const frame = await cspFrame(policy);
  try {
    return await body(frame);
  } finally {
    frame.close();
  }
}

/** A component with styles, for the nonce experiment. */
@Component({
  selector: 'app-nonce-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<p class="nonce-card">Styled by Angular</p>',
  styles: '.nonce-card { color: rebeccapurple; }',
})
class NonceCard {}

const POLICIES = {
  none: '',
  self: "script-src 'self'",
  trustedTypes: "require-trusted-types-for 'script'",
} as const;

/** CSP blocks injected scripts; Trusted Types blocks unsafe DOM writes like innerHTML. */
@Component({
  imports: [CaseList],
  selector: 'app-csp-trusted-types-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/security-lesson.scss',
  ],
  templateUrl: './csp-trusted-types-demo.html',
})
export default class CspTrustedTypesDemo {
  protected readonly policies = POLICIES;
  protected readonly policy = signal<keyof typeof POLICIES>('self');
  protected readonly result = signal('');

  protected async injectScript(): Promise<void> {
    this.result.set(
      await inFrame(POLICIES[this.policy()], async (frame) => {
        frame.inject(SCRIPT);
        await settle();
        return `inline script ran: ${frame.win.ran === true}${frame.violations.length ? ` · ${frame.violations.join(', ')}` : ''}`;
      }),
    );
  }

  protected async setHtml(): Promise<void> {
    this.result.set(
      await inFrame(POLICIES[this.policy()], (frame) => {
        try {
          frame.doc.body.innerHTML = '<b>Naruto</b>';
          return `innerHTML worked: ${frame.doc.body.innerHTML}`;
        } catch (error) {
          return `innerHTML threw: ${message(error)}`;
        }
      }),
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'No CSP · inject an inline <script>',
      run: () =>
        inFrame('', async (frame) => {
          frame.inject(SCRIPT);
          await settle();
          return `ran: ${frame.win.ran === true}`;
        }),
    },
    {
      code: "CSP script-src 'self' · inject an inline <script>",
      run: () =>
        inFrame(POLICIES.self, async (frame) => {
          frame.inject(SCRIPT);
          await settle();
          return `ran: ${frame.win.ran === true} · violation: ${frame.violations.join(', ')}`;
        }),
    },
    {
      code: "CSP script-src 'self' 'sha256-…' of that exact script (what autoCsp writes)",
      run: async () => {
        const hash = await hashOf(SCRIPT);
        return inFrame(`script-src 'self' ${hash}`, async (frame) => {
          frame.inject(SCRIPT);
          frame.inject(`${SCRIPT}; window.extra = true`);
          await settle();
          return `the hashed script ran: ${frame.win.ran === true} · a changed one ran: ${(frame.win as { extra?: boolean }).extra === true}`;
        });
      },
    },
    {
      code: "CSP require-trusted-types-for 'script' · body.innerHTML = '<b>Naruto</b>'",
      run: () =>
        inFrame(POLICIES.trustedTypes, (frame) => {
          try {
            frame.doc.body.innerHTML = '<b>Naruto</b>';
            return 'no error';
          } catch (error) {
            return `${(error as Error).name}: ${message(error)}`;
          }
        }),
    },
    {
      code: "Same CSP · a policy: trustedTypes.createPolicy('demo', { createHTML })",
      run: () =>
        inFrame(POLICIES.trustedTypes, (frame) => {
          const policy = frame.win.trustedTypes!.createPolicy('demo', {
            createHTML: (html: string) => html.replace(/</g, '&lt;'),
          });
          frame.doc.body.innerHTML = policy.createHTML('<b>Naruto</b>') as unknown as string;
          return `innerHTML is now: ${frame.doc.body.innerHTML}`;
        }),
    },
    {
      code: "CSP trusted-types angular · createPolicy('demo'), then createPolicy('angular')",
      run: () =>
        inFrame("require-trusted-types-for 'script'; trusted-types angular", (frame) => {
          const tryPolicy = (name: string) => {
            try {
              frame.win.trustedTypes!.createPolicy(name, {});
              return 'created';
            } catch (error) {
              return message(error);
            }
          };
          return `demo: ${tryPolicy('demo')} · angular: ${tryPolicy('angular')}`;
        }),
    },
    {
      code: "provide CSP_NONCE 'r4nd0m' · bootstrap a component with styles",
      run: async () => {
        const app: ApplicationRef = await createApplication({
          providers: [{ provide: CSP_NONCE, useValue: 'r4nd0m' }],
        });
        const host = document.createElement('div');
        host.appendChild(document.createElement('app-nonce-card'));
        try {
          app.bootstrap(NonceCard, host.firstElementChild!);
          const styles = [...document.querySelectorAll('style')].filter((style) =>
            style.textContent?.includes('.nonce-card'),
          );
          return `<style> tags added: ${styles.length} · nonce: ${styles.map((style) => style.getAttribute('nonce')).join(', ')}`;
        } finally {
          app.destroy();
        }
      },
    },
    {
      code: "This site: fetch('/') headers and angular.json's autoCsp",
      run: async () => {
        const response = await fetch('/', { cache: 'no-store' });
        const config = await (await fetch('/code/angular.json', { cache: 'no-store' })).text();
        return `content-security-policy header: ${response.headers.get('content-security-policy') ?? 'none'} · autoCsp in angular.json: ${config.includes('autoCsp')}`;
      },
    },
  ];
}
