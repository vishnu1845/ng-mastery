import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type Broth = 'mild' | 'hot' | 'classic';

/**
 * A menu card with every kind of i18n marker: a custom id, a meaning and a description,
 * an attribute, an interpolation, and plural and select ICU expressions.
 */
@Component({
  selector: 'app-ramen-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Line breaks inside i18n text become part of the message (and its id), so no reformatting
  // prettier-ignore
  template: `
    <h4 i18n="menu card|The heading of the menu card@@menuTitle">Today's ramen</h4>
    <p class="welcome" i18n="greeting|Says hello to the customer">Welcome, {{ name() }}!</p>
    <p class="bowls" i18n="order size">{bowls(), plural,
      =0 {No bowls yet} =1 {One bowl} other {{{ bowls() }} bowls}}</p>
    <p class="broth" i18n="broth">{broth(), select,
      mild {Mild broth} hot {Spicy broth} other {Classic broth}}</p>
    <button type="button" class="btn" title="More noodles, please" i18n-title i18n>
      Extra noodles
    </button>
  `,
  styles: `
    :host {
      display: block;
    }
    h4 {
      margin: 0 0 0.25rem;
    }
    p {
      margin: 0.25rem 0;
    }
  `,
})
export class RamenMenu {
  readonly name = input('Naruto');
  readonly bowls = input(1);
  readonly broth = input<Broth>('classic');
}
