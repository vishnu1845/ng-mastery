import { Component } from '@angular/core';
import { LikeBox } from './like-box';
import { PlainBox } from './plain-box';
import { ViewportBox } from './viewport-box';

/** The page: three hydrate triggers and one plain @defer block. */
@Component({
  selector: 'app-product-reviews',
  imports: [LikeBox, PlainBox, ViewportBox],
  template: `
    <div class="page-box">
      @defer (hydrate on interaction) {
        <app-like-box label="hydrate on interaction" />
      }
      @defer (hydrate never) {
        <app-like-box label="hydrate never" />
      }
      @defer (on viewport) {
        <app-plain-box />
      } @placeholder {
        <p class="line" data-testid="placeholder">Placeholder of a plain &#64;defer</p>
      }
      <div style="height: 900px"></div>
      @defer (hydrate on viewport) {
        <app-viewport-box />
      }
    </div>
  `,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class ProductReviews {}
