import { Component } from '@angular/core';
import { DownloadList } from '../_shared/download-list';
import { ProductReviews } from './product-reviews';

/** A product page whose reviews load only when the reader asks for them. */
@Component({
  selector: 'app-product-page',
  imports: [DownloadList, ProductReviews],
  template: `
    <article class="stack">
      <h4 class="side-title">Mechanical keyboard · $89</h4>
      @defer (on interaction) {
        <app-product-reviews />
      } @placeholder {
        <button type="button" class="state" data-state="placeholder">Show 3 reviews</button>
      } @loading {
        <p class="state state-loading" data-state="loading">Loading reviews…</p>
      }
    </article>
    <app-download-list />
  `,
  styleUrl: '../_shared/defer-lesson.scss',
})
export class ProductPage {}
