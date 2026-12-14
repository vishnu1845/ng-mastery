import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, ActivatedRouteSnapshot } from '@angular/router';

export const SEO_PRODUCTS: Record<string, { name: string; blurb: string }> = {
  '1': { name: 'Keyboard', blurb: 'A quiet mechanical keyboard with a full number pad.' },
  '2': { name: 'Mouse', blurb: 'A light wireless mouse with a two-month battery.' },
  '3': { name: 'Monitor', blurb: 'A 27-inch 4K monitor with a stand that rotates.' },
};

/** The route's title: the TitleStrategy turns it into "Mouse | NgMastery". */
export const productTitle = (route: ActivatedRouteSnapshot): string =>
  SEO_PRODUCTS[route.paramMap.get('id') ?? '']?.name ?? 'Unknown product';

/** A product page with its own description, Open Graph tags and canonical link. */
@Component({
  selector: 'app-seo-product',
  template: `
    <article class="page-box">
      <h2 class="line" data-testid="name">{{ product().name }}</h2>
      <p class="line">{{ product().blurb }}</p>
    </article>
  `,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class SeoProduct {
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  protected readonly product = signal(SEO_PRODUCTS['1']);

  constructor() {
    const siteDescription = this.meta.getTag('name="description"')?.content;

    // The router reuses this component from /products/1 to /products/2: follow the param
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed())
      .subscribe((params) => this.show(params.get('id') ?? '1'));

    // LEAVING: give the rest of the site its own head back
    inject(DestroyRef).onDestroy(() => {
      if (siteDescription) this.meta.updateTag({ name: 'description', content: siteDescription });
      this.meta.removeTag('property="og:title"');
      this.meta.removeTag('property="og:description"');
      this.document.head.querySelector('link[rel=canonical]')?.remove();
    });
  }

  private show(id: string): void {
    const product = SEO_PRODUCTS[id] ?? SEO_PRODUCTS['1'];
    this.product.set(product);

    // updateTag: changes the tag if it exists, adds it if not, so there is never a duplicate
    this.meta.updateTag({ name: 'description', content: product.blurb });
    this.meta.updateTag({ property: 'og:title', content: product.name });
    this.meta.updateTag({ property: 'og:description', content: product.blurb });

    // CANONICAL LINK: Meta only handles <meta>, so use the DOCUMENT (it exists on the server too)
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel=canonical]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      // appendChild, not append(): the server's DOM is not a full browser DOM
      this.document.head.appendChild(link);
    }
    link.setAttribute(
      'href',
      `${this.document.location.origin}/ssr-hydration/seo-meta/products/${id}`,
    );
  }
}
