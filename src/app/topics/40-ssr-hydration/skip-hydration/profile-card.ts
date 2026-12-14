import { Component, ElementRef, inject } from '@angular/core';

/**
 * A widget that edits its own DOM by hand (like an old chart or jQuery plugin). On the server it
 * prepended a <span>, so its server HTML no longer matches its template.
 */
@Component({
  selector: 'app-clock-widget',
  template: `<p class="clock">12:00</p>`,
})
export class ClockWidget {
  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    // DOM BY HAND: Angular doesn't know about this node
    queueMicrotask(() =>
      host.prepend(Object.assign(document.createElement('span'), { textContent: '⏰ ' })),
    );
  }
}

/** The same widget, opting itself out of hydration. */
@Component({
  selector: 'app-clock-widget',
  template: `<p class="clock">12:00</p>`,
  host: { ngSkipHydration: 'true' },
})
export class SelfSkippingClock extends ClockWidget {}

// THE PARENTS: the same page, three ways

@Component({
  selector: 'app-profile-card',
  imports: [ClockWidget],
  template: `<h3 class="name">Mikasa</h3>
    <app-clock-widget />`,
})
export class ProfileCard {}

@Component({
  selector: 'app-profile-card-skipping',
  imports: [ClockWidget],
  template: `<h3 class="name">Mikasa</h3>
    <app-clock-widget ngSkipHydration />`,
})
export class ProfileCardSkipping {}

@Component({
  selector: 'app-profile-card-self-skip',
  imports: [SelfSkippingClock],
  template: `<h3 class="name">Mikasa</h3>
    <app-clock-widget />`,
})
export class ProfileCardSelfSkip {}

// WRONG PLACE: ngSkipHydration on an element that isn't a component host
@Component({
  selector: 'app-profile-card-on-div',
  template: `<h3 class="name">Mikasa</h3>
    <div ngSkipHydration><p class="clock">12:00</p></div>`,
})
export class ProfileCardOnDiv {}

// INVALID HTML: a <table> with no <tbody>. The browser's parser adds one, the server doesn't
@Component({
  selector: 'app-profile-card-table',
  template: `<table class="stats">
    <tr>
      <td>Mikasa</td>
    </tr>
  </table>`,
})
export class ProfileCardBadNesting {}

/** What the server sent: the widget's HTML carries the <span> its DOM code added. */
export const SERVER = {
  widget: {
    html: '<h3 class="name">Mikasa</h3><app-clock-widget ngh="1"><span>⏰ </span><p class="clock">12:00</p></app-clock-widget>',
    ngh: [{}, {}],
  },
  skipped: {
    html: '<h3 class="name">Mikasa</h3><app-clock-widget ngskiphydration="true"><span>⏰ </span><p class="clock">12:00</p></app-clock-widget>',
    ngh: [{}],
  },
  onDiv: {
    html: '<h3 class="name">Mikasa</h3><div ngskiphydration=""><p class="clock">12:00</p></div>',
    ngh: [{}],
  },
  badNesting: {
    html: '<table class="stats"><tr><td>Mikasa</td></tr></table>',
    ngh: [{}],
  },
};
