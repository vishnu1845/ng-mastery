import { Component } from '@angular/core';

// BROKEN ON THE SERVER: window doesn't exist there, so this constructor throws during SSR
@Component({
  selector: 'app-window-in-constructor',
  template: `<p class="page-box" data-testid="width">The window is {{ width }}px wide</p>`,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class WindowInConstructor {
  protected readonly width = window.innerWidth;
}
