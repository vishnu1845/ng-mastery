import { APP_BASE_HREF, PlatformLocation } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { withHashLocation } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { ShopLinks } from './shop-links';

const ROUTES = [{ path: '**', component: ShopLinks }];

/** The hrefs a sandbox app renders and where it navigates, for one base href. */
async function shopUnder(baseHref: string, hash = false) {
  return inSandbox(
    ROUTES,
    async (app) => {
      await app.go('/cart');
      const links = [...app.host.querySelectorAll('a')].map((a) => a.getAttribute('href'));
      const external = app.host.querySelector('.external')?.textContent?.trim();
      return { links, external, address: app.address.href };
    },
    { baseHref, features: hash ? [withHashLocation()] : [] },
  );
}

/** Where a relative URL ends up, the way the browser resolves it against a base. */
const resolve = (relative: string, base: string) => new URL(relative, base).pathname;

/** The base href: the folder an app is served from. Every relative URL starts there. */
@Component({
  imports: [CaseList],
  selector: 'app-base-href-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './base-href-demo.html',
})
export default class BaseHrefDemo {
  private readonly platformLocation = inject(PlatformLocation);
  private readonly appBaseHref = inject(APP_BASE_HREF, { optional: true });

  protected readonly baseHref = signal('/shop/');
  protected readonly page = signal('/shop/products/42');
  protected readonly rows = computed(() => {
    const origin = 'https://ramen.example';
    const base = origin + this.baseHref();
    const page = origin + this.page();
    return ['main.js', 'media/logo.svg', 'assets/i18n/en.json'].map((file) => ({
      file,
      withBase: resolve(file, base),
      withoutBase: resolve(file, page),
    }));
  });

  protected readonly cases: Case[] = [
    {
      code: "This page: document.querySelector('base').getAttribute('href') · document.baseURI",
      run: () => {
        const href = document.querySelector('base')?.getAttribute('href');
        return `<base href="${href}"> · baseURI path: ${new URL(document.baseURI).pathname}`;
      },
    },
    {
      code: 'inject(PlatformLocation).getBaseHrefFromDOM() · inject(APP_BASE_HREF)',
      run: () =>
        `"${this.platformLocation.getBaseHrefFromDOM()}" · APP_BASE_HREF: ${this.appBaseHref === null ? 'not provided' : `"${this.appBaseHref}"`}`,
    },
    {
      code: "An app with APP_BASE_HREF '/shop/': its routerLinks and prepareExternalUrl('/cart')",
      run: async () => {
        const { links, external } = await shopUnder('/shop/');
        return `${links.join(' · ')} · ${external}`;
      },
    },
    {
      code: "The same app navigates to '/cart': the address bar",
      run: async () => {
        const { address } = await shopUnder('/shop/');
        return new URL(address).pathname;
      },
    },
    {
      code: 'withHashLocation(): the route lives after the #',
      run: async () => {
        const { links, address } = await shopUnder('/', true);
        const url = new URL(address);
        return `links: ${links.join(' · ')} · address: ${url.pathname}${url.hash} · the server sees only "${url.pathname}"`;
      },
    },
    {
      code: "new URL('media/logo.svg', …) on the page /shop/products/42",
      run: () =>
        `with <base href="/shop/">: ${resolve('media/logo.svg', 'https://ramen.example/shop/')} · without a base: ${resolve('media/logo.svg', 'https://ramen.example/shop/products/42')}`,
    },
  ];
}
