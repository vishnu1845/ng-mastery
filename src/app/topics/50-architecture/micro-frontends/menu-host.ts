import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { loadRemoteMenu } from '../../43-testing-basics/_shared/lab';

/**
 * The host (shell) app's side. It never imports the remote's code: it downloads the remote's
 * built bundle when needed, then uses <ichiraku-menu> like any HTML element: data goes in as an
 * attribute, results come back as a DOM event.
 */
@Component({
  selector: 'app-menu-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // <ichiraku-menu> is not an Angular component the compiler knows about
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="row">
      @for (name of guests; track name) {
        <button type="button" [attr.aria-pressed]="guest() === name" (click)="guest.set(name)">
          {{ name }}
        </button>
      }
    </div>
    @if (state() === 'idle') {
      <button type="button" (click)="load()">Load the menu team's micro-frontend</button>
    } @else {
      <p class="line muted">{{ state() }}</p>
    }
    @if (state() !== 'idle') {
      <ichiraku-menu data-testid="remote" [attr.guest]="guest()" (ordered)="onOrder($event)" />
    }
    <p class="line" data-testid="host-log">Host got: {{ last() }}</p>
  `,
})
export class MenuHost {
  protected readonly guests = ['Naruto', 'Sakura', 'Kakashi'];
  readonly guest = signal('Naruto');
  readonly state = signal<'idle' | string>('idle');
  readonly last = signal('nothing yet');

  async load(): Promise<void> {
    this.state.set('Downloading the remote…');
    const remote = await loadRemoteMenu();
    await remote.defineMenu();
    this.state.set(`Remote running: its own Angular ${remote.remoteAngular.version}`);
  }

  protected onOrder(event: Event): void {
    this.last.set(`ordered "${(event as CustomEvent<string>).detail}" for ${this.guest()}`);
  }
}
