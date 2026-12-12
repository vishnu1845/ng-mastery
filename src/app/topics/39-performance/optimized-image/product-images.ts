import { IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';
import { Component, Provider, signal } from '@angular/core';

/**
 * A custom loader: turns ngSrc + a width into an image URL. Real apps point it at an image CDN
 * (or use a built-in one: provideImgixLoader, provideCloudinaryLoader, …) that resizes on request.
 */
export const demoImageLoader: Provider = {
  provide: IMAGE_LOADER,
  useValue: (config: ImageLoaderConfig) =>
    `/demo-data/images/${config.src}${config.width ? `?w=${config.width}` : ''}`,
};

// THE LIVE PAGE: one priority hero image (the LCP element) and lazy thumbnails further down
@Component({
  selector: 'app-product-page',
  imports: [NgOptimizedImage],
  providers: [demoImageLoader],
  template: `
    <img ngSrc="desk.svg" width="1200" height="600" priority alt="A desk setup" class="hero" />
    <p class="line muted">Scroll the box: each lazy image downloads only when it comes near.</p>
    <div class="scroll-box thumbs">
      <div class="spacer">↓ scroll</div>
      @for (name of thumbs; track name) {
        <figure>
          <img
            [ngSrc]="name + '.svg'"
            width="400"
            height="300"
            [alt]="name"
            (load)="loaded(name)"
          />
          <figcaption class="mono">
            {{ name }}.svg · {{ seen().includes(name) ? 'downloaded' : 'not downloaded yet' }}
          </figcaption>
        </figure>
      }
    </div>
  `,
  styleUrl: '../_shared/perf-lesson.scss',
  styles: `
    :host {
      display: grid;
      gap: var(--space-3);
    }

    .hero,
    figure img {
      width: 100%;
      height: auto;
      border-radius: var(--radius-sm);
    }

    .thumbs {
      display: grid;
      gap: var(--space-3);
      padding: var(--space-2);
    }

    .spacer {
      display: grid;
      place-items: center;
      height: 14rem;
      color: var(--text-muted);
    }

    figure {
      margin: 0;
    }

    figcaption {
      font-size: var(--fs-xs);
    }
  `,
})
export class ProductPage {
  protected readonly thumbs = ['plant', 'lamp', 'mug'];
  protected readonly seen = signal<string[]>([]);

  protected loaded(name: string): void {
    this.seen.update((seen) => [...seen, name]);
  }
}

// FOR THE MEASUREMENTS: one <img> each
@Component({
  selector: 'app-lazy-image',
  imports: [NgOptimizedImage],
  template: `<img ngSrc="/demo-data/images/desk.svg" width="1200" height="600" alt="A desk" />`,
})
export class LazyImage {}

@Component({
  selector: 'app-priority-image',
  imports: [NgOptimizedImage],
  template: `<img
    ngSrc="/demo-data/images/desk.svg"
    width="1200"
    height="600"
    priority
    alt="A desk"
  />`,
})
export class PriorityImage {}

@Component({
  selector: 'app-loader-image',
  imports: [NgOptimizedImage],
  providers: [demoImageLoader],
  template: `<img ngSrc="desk.svg" width="600" height="300" alt="A desk" />`,
})
export class LoaderImage {}

@Component({
  selector: 'app-responsive-image',
  imports: [NgOptimizedImage],
  providers: [demoImageLoader],
  template: `<img ngSrc="desk.svg" width="1200" height="600" sizes="50vw" alt="A desk" />`,
})
export class ResponsiveImage {}

@Component({
  selector: 'app-fill-image',
  imports: [NgOptimizedImage],
  template: `
    <div style="position: relative; height: 200px">
      <img ngSrc="/demo-data/images/desk.svg" fill alt="A desk" />
    </div>
  `,
})
export class FillImage {}

// BROKEN: no width and height, and no fill
@Component({
  selector: 'app-no-size-image',
  imports: [NgOptimizedImage],
  template: `<img ngSrc="/demo-data/images/desk.svg" alt="A desk" />`,
})
export class NoSizeImage {}
