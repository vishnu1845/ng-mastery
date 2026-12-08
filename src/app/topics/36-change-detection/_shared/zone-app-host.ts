import { Component, ElementRef, input, OnDestroy, signal, Type, viewChild } from '@angular/core';
import { startZoneApp, ZoneApp } from './zone-app';

/** A button that loads Zone.js and starts a small Zone.js app here, with one component. */
@Component({
  selector: 'app-zone-app-host',
  template: `
    @if (!app()) {
      <button type="button" class="btn" (click)="start()">Load Zone.js and start the app</button>
    }
    <div #host></div>
  `,
})
export class ZoneAppHost implements OnDestroy {
  readonly component = input.required<Type<unknown>>();
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  protected readonly app = signal<ZoneApp<unknown> | null>(null);

  protected async start(): Promise<void> {
    this.app.set(await startZoneApp(this.component(), { host: this.host().nativeElement }));
  }

  ngOnDestroy(): void {
    this.app()?.destroy();
  }
}
