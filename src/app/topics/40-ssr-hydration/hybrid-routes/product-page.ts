import { Component, inject, RESPONSE_INIT } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

export const PRODUCTS: Record<string, string> = {
  '1': 'Keyboard',
  '2': 'Mouse',
  '3': 'Monitor',
  '4': 'Headset',
  '5': 'Webcam',
};

/** A product page. An unknown id gets a real 404 status from the server (RESPONSE_INIT). */
@Component({
  selector: 'app-product-page',
  template: `
    <div class="page-box">
      <p class="line" data-testid="product">{{ name ?? 'No product ' + id }}</p>
    </div>
  `,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class ProductPage {
  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  protected readonly name = PRODUCTS[this.id] as string | undefined;

  constructor() {
    // SERVER ONLY: RESPONSE_INIT is null in the browser and while prerendering
    const response = inject(RESPONSE_INIT, { optional: true });
    if (!this.name && response) response.status = 404;
  }
}

/** A plain page for the routes whose status and headers come from app.routes.server.ts. */
@Component({
  selector: 'app-notice-page',
  template: `<p class="page-box line" data-testid="notice">{{ text }}</p>`,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class NoticePage {
  protected readonly text = inject(ActivatedRoute).snapshot.data['text'] as string;
}
