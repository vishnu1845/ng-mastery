import { isDevMode } from '@angular/core';

/** What a server answered for one URL, read without running any of its JavaScript ("View source"). */
export interface ServerPage {
  status: number;
  html: string;
  /** The HTML parsed into a document: scripts never run in it. */
  doc: Document;
  headers: Headers;
}

/** Fetches a URL of this site and parses the HTML, like a search engine bot sees it. */
export async function serverPage(path: string): Promise<ServerPage> {
  const response = await fetch(path, { cache: 'no-store', headers: { accept: 'text/html' } });
  const html = await response.text();
  return {
    status: response.status,
    html,
    doc: new DOMParser().parseFromString(html, 'text/html'),
    headers: response.headers,
  };
}

/** "ssg", "ssr", or "(none)": the attribute Angular's server puts on the root element. */
export function serverContext(page: ServerPage): string {
  const root = page.doc.querySelector('[ng-server-context]');
  return root?.getAttribute('ng-server-context') ?? '(none)';
}

/** The text of an element in the server HTML, or a note that it isn't there. */
export function textOf(page: ServerPage, selector: string): string {
  const element = page.doc.querySelector(selector);
  return element ? (element.textContent ?? '').replace(/\s+/g, ' ').trim() : '(not in the HTML)';
}

/** Is the element in the server HTML at all? */
export function hasElement(page: ServerPage, selector: string): boolean {
  return page.doc.querySelector(selector) !== null;
}

/** The size of the HTML, in kB. */
export function kb(page: ServerPage): number {
  return Math.round(new Blob([page.html]).size / 1024);
}

/** ng serve renders every page per request; a production build serves prerendered pages as files. */
export function buildName(): string {
  return isDevMode() ? 'development' : 'production';
}
