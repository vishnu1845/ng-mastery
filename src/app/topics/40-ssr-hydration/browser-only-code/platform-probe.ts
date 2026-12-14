import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, Component, inject, PLATFORM_ID, signal } from '@angular/core';

/** The same component, rendered on the server and then in the browser: what it can see in each. */
@Component({
  selector: 'app-platform-probe',
  template: `
    <dl class="readout page-box">
      <dt>Platform</dt>
      <dd data-testid="platform">{{ platform }}</dd>
      <dt>typeof window</dt>
      <dd data-testid="window">{{ windowType }}</dd>
      <dt>inject(DOCUMENT).location.pathname</dt>
      <dd data-testid="path">{{ path }}</dd>
      <dt>localStorage (only read in the browser)</dt>
      <dd data-testid="storage">{{ saved }}</dd>
      <dt>Width, set in afterNextRender()</dt>
      <dd data-testid="width">{{ width() }}</dd>
    </dl>
  `,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class PlatformProbe {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly platform = this.browser ? 'browser' : 'server';
  protected readonly windowType = typeof window;
  // DOCUMENT works on both sides: on the server it is the page being rendered
  protected readonly path = inject(DOCUMENT).location.pathname;
  // GUARDED: the server has no localStorage
  protected readonly saved = this.browser ? `${localStorage.length} keys` : 'skipped on the server';
  protected readonly width = signal('not measured');

  constructor() {
    // BROWSER ONLY: afterNextRender never runs on the server
    afterNextRender(() => this.width.set(`${window.innerWidth}px`));
  }
}
