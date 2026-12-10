import { Component } from '@angular/core';

interface Review {
  author: string;
  stars: number;
  text: string;
}

/** The heavy part of a product page. Used only inside @defer, so it gets its own chunk. */
@Component({
  selector: 'app-product-reviews',
  host: { 'data-state': 'content' },
  template: `
    <ul class="reviews">
      @for (review of reviews; track review.author) {
        <li>
          <strong>{{ review.author }}</strong>
          <span aria-label="{{ review.stars }} stars">{{ '★'.repeat(review.stars) }}</span>
          <p>{{ review.text }}</p>
        </li>
      }
    </ul>
  `,
  styles: `
    .reviews {
      display: grid;
      gap: var(--space-2);
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: var(--fs-sm);
    }
    p {
      margin: 0;
      color: var(--text-muted);
    }
  `,
})
export class ProductReviews {
  protected readonly reviews: Review[] = [
    { author: 'Naruto', stars: 5, text: 'Loud, fast, and it survived a ramen spill.' },
    { author: 'Mikasa', stars: 4, text: 'Solid build. The space bar is a little stiff.' },
    { author: 'Goku', stars: 5, text: 'I typed so fast the keys started glowing.' },
  ];
}
