import { Component, EnvironmentInjector, inject, isDevMode, Type } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import {
  FillImage,
  LazyImage,
  LoaderImage,
  NoSizeImage,
  PriorityImage,
  ProductPage,
  ResponsiveImage,
} from './product-images';

/** Renders one image component and reads the attributes NgOptimizedImage wrote on the <img>. */
function attributes(
  env: EnvironmentInjector,
  type: Type<unknown>,
  names: string[],
): Promise<string> {
  return measure(type, env, ({ host }) => {
    const img = host.querySelector('img')!;
    return names.map((name) => `${name}="${img.getAttribute(name) ?? '(none)'}"`).join(' ');
  });
}

/** NgOptimizedImage, measured: the attributes it writes, srcset, and what it refuses. */
@Component({
  imports: [CaseList, ProductPage],
  selector: 'app-optimized-image-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './optimized-image-demo.html',
})
export default class OptimizedImageDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: '<img ngSrc="/demo-data/images/desk.svg" width="1200" height="600">',
      run: () =>
        attributes(this.env, LazyImage, ['loading', 'fetchpriority', 'decoding', 'srcset']),
    },
    {
      code: 'The same image with priority',
      run: () => attributes(this.env, PriorityImage, ['loading', 'fetchpriority', 'decoding']),
    },
    {
      code: 'With a custom IMAGE_LOADER: <img ngSrc="desk.svg" width="600" height="300">',
      run: () => attributes(this.env, LoaderImage, ['src', 'srcset']),
    },
    {
      code: 'With the loader and sizes="50vw"',
      run: () =>
        measure(ResponsiveImage, this.env, ({ host }) => {
          const img = host.querySelector('img')!;
          const widths = img.getAttribute('srcset')!.split(', ');
          return `sizes="${img.getAttribute('sizes')}" · srcset has ${widths.length} widths, from ${widths[0].split(' ')[1]} to ${widths.at(-1)!.split(' ')[1]}`;
        }),
    },
    {
      code: '<img ngSrc="…" fill> inside a position: relative box',
      run: () =>
        measure(FillImage, this.env, ({ host }) => {
          const img = host.querySelector('img')!;
          return `position: ${img.style.position} · width ${img.style.width} · height ${img.style.height} · sizes="${img.getAttribute('sizes')}"`;
        }),
    },
    {
      code: '<img ngSrc="…"> with no width, no height and no fill',
      run: async () => {
        try {
          await measure(NoSizeImage, this.env, () => undefined);
          return 'no error';
        } catch (error) {
          const message = (error as Error).message;
          return isDevMode()
            ? `development build: ${message.slice(0, message.indexOf(' (activated'))} … ${message.match(/these required attributes are missing: [^.]+/)?.[0]}`
            : `production build: ${(error as Error).name}: ${message}`;
        }
      },
    },
    {
      code: 'The server-rendered <head> of this page: a preload link for the priority image?',
      run: () => {
        const link = document.head.querySelector<HTMLLinkElement>('link[rel=preload][as=image]');
        return link
          ? `<link rel="preload" as="image" href="${link.getAttribute('href')}" fetchpriority="${link.getAttribute('fetchpriority')}">`
          : 'not found: open this page directly (the server adds it, not the browser)';
      },
    },
  ];
}
