import { isPlatformServer } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';

/** The page each render mode serves: it says where and when it was rendered. */
@Component({
  selector: 'app-rendered-at',
  template: `
    <div class="page-box">
      <p class="line">
        Rendered on the <strong data-testid="where">{{ where }}</strong>
      </p>
      <p class="line mono">
        at <span data-testid="time">{{ time }}</span>
      </p>
    </div>
  `,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class RenderedAt {
  protected readonly where = isPlatformServer(inject(PLATFORM_ID)) ? 'server' : 'browser';
  protected readonly time = new Date().toISOString();
}
