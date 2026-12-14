import { Component, computed, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { buildName } from '../../41-build-compilation/_shared/build-files';
import { answer, HostRule } from './static-host';

/** Status, content type and the page title of a URL on this server. */
async function probe(url: string) {
  const response = await fetch(url, { cache: 'no-store' });
  const html = await response.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const type = (response.headers.get('content-type') ?? '').split(';')[0];
  const appRoot = doc.querySelector('app-root');
  return {
    status: response.status,
    type,
    title: doc.title.split(' | ')[0],
    rendered: (appRoot?.children.length ?? 0) > 0,
  };
}

/** Hosting: every deep link must reach the app, and missing files must stay 404. */
@Component({
  imports: [CaseList],
  selector: 'app-hosting-spa-fallback-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './hosting-spa-fallback-demo.html',
})
export default class HostingSpaFallbackDemo {
  protected readonly build = buildName();
  protected readonly rule = signal<HostRule>('none');
  protected readonly urls = ['/', '/products/42', '/main-2DKIA2PE.js', '/chunk-OLD12345.js'];
  protected readonly answers = computed(() =>
    this.urls.map((url) => ({ url, ...answer(url, this.rule()) })),
  );

  protected readonly cases: Case[] = [
    {
      code: "fetch(this page's URL): a deep link straight from the server",
      run: async () => {
        const page = await probe(location.pathname);
        return `${this.build} build: ${page.status} ${page.type} · page content in the HTML: ${page.rendered}`;
      },
    },
    {
      code: "fetch(location.pathname + '/index.html'): the prerendered file behind it",
      run: async () => {
        const page = await probe(`${location.pathname}/index.html`);
        return `${this.build} build: ${page.status} · title "${page.title}"`;
      },
    },
    {
      code: "fetch('/index.csr.html'): the empty shell for client-side rendering",
      run: async () => {
        const page = await probe('/index.csr.html');
        return `${this.build} build: ${page.status} · page content in the HTML: ${page.rendered}`;
      },
    },
    {
      code: "fetch('/deployment/no-such-page'): an unknown route",
      run: async () => {
        const page = await probe('/deployment/no-such-page');
        return `${this.build} build: ${page.status} ${page.type} · title "${page.title}"`;
      },
    },
    {
      code: "fetch('/chunk-OLD12345.js'): a file an old tab asks for after a deploy",
      run: async () => {
        const page = await probe('/chunk-OLD12345.js');
        return `${this.build} build: ${page.status} ${page.type}`;
      },
    },
  ];
}
