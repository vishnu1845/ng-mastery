import { SEO_PRODUCTS } from './seo-product';
import { DOCUMENT } from '@angular/common';
import { ApplicationRef, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { serverPage } from '../_shared/server-html';

const LESSON = '/ssr-hydration/seo-meta';

/** What a search engine reads in a <head>. */
interface Head {
  title: string;
  description: string;
  ogTitle: string;
  canonical: string;
}

function readHead(doc: Document): Head {
  const content = (selector: string) =>
    doc.head.querySelector(selector)?.getAttribute('content') ?? '(none)';
  return {
    title: doc.title,
    description: content('meta[name=description]'),
    ogTitle: content('meta[property="og:title"]'),
    canonical: doc.head.querySelector('link[rel=canonical]')?.getAttribute('href') ?? '(none)',
  };
}

/** "http://localhost:4000/ssr-hydration/…" → "/ssr-hydration/…" (the origin depends on the server). */
const pathOf = (href: string) => (href === '(none)' ? href : new URL(href).pathname);

/** SEO, measured: the <head> the server sends, and how it changes as you navigate. */
@Component({
  imports: [CaseList, RouterLink, RouterOutlet],
  selector: 'app-seo-meta-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './seo-meta-demo.html',
})
export default class SeoMetaDemo {
  private readonly router = inject(Router);
  private readonly appRef = inject(ApplicationRef);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly document = inject(DOCUMENT);
  protected readonly head = signal<Head | null>(null);

  constructor() {
    // LIVE: read the <head> again after every navigation, once the app is stable
    // (the site's description of a page can load a moment later, as a pending task)
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        void this.appRef.whenStable().then(() => this.head.set(readHead(this.document)));
      });
  }

  /** Navigates in this tab and waits until the page and the title are updated. */
  private async go(url: string): Promise<Head> {
    await this.router.navigateByUrl(url);
    await this.appRef.whenStable();
    return readHead(this.document);
  }

  protected readonly cases: Case[] = [
    {
      code: `fetch('${LESSON}/products/2'): the <head> in the server HTML`,
      run: async () => {
        const page = await serverPage(`${LESSON}/products/2`);
        const head = readHead(page.doc);
        return `<title> "${head.title}" · description "${head.description}" · og:title "${head.ogTitle}" · canonical ${pathOf(head.canonical)}`;
      },
    },
    {
      code: 'The same HTML: how many <meta name="description"> (index.html has one too)',
      run: async () => {
        const page = await serverPage(`${LESSON}/products/2`);
        return `${page.doc.querySelectorAll('meta[name=description]').length}: updateTag() replaced the default`;
      },
    },
    {
      code: 'router.navigateByUrl(…/products/1), then …/products/3: the <head> in this tab',
      run: async () => {
        await this.go(`${LESSON}/products/1`);
        const head = await this.go(`${LESSON}/products/3`);
        const canonicals = this.document.head.querySelectorAll('link[rel=canonical]').length;
        return `title "${head.title}" · description "${head.description}" · canonical links: ${canonicals} · ${pathOf(head.canonical)}`;
      },
    },
    {
      code: 'Then back to the lesson: the product page is destroyed',
      run: async () => {
        await this.go(`${LESSON}/products/2`);
        const head = await this.go(LESSON);
        const canonicals = this.document.head.querySelectorAll('link[rel=canonical]').length;
        return `product tags gone: ${!Object.values(SEO_PRODUCTS).some((item) => item.blurb === head.description)} · og:title "${head.ogTitle}" · canonical links: ${canonicals} · ${pathOf(head.canonical)}`;
      },
    },
    {
      code: "meta.addTag({ name: 'keywords', … }) twice, then meta.updateTag(…) twice",
      run: () => {
        const count = () => this.document.head.querySelectorAll('meta[name=keywords]').length;
        this.meta.addTag({ name: 'keywords', content: 'angular' });
        this.meta.addTag({ name: 'keywords', content: 'angular, ssr' });
        const added = count();
        this.meta.removeTag('name="keywords"');
        this.meta.removeTag('name="keywords"');
        this.meta.updateTag({ name: 'keywords', content: 'angular' });
        this.meta.updateTag({ name: 'keywords', content: 'angular, ssr' });
        const updated = count();
        this.meta.removeTag('name="keywords"');
        return `addTag ×2: ${added} tags · updateTag ×2: ${updated} tag`;
      },
    },
    {
      code: "inject(Title).getTitle() on this lesson (the route's title + the TitleStrategy)",
      run: () => `"${this.title.getTitle()}"`,
    },
  ];
}
