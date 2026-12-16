import { DOCUMENT } from '@angular/common';
import { inject, Service } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { APP_LINKS } from '../app-links';

/** The description of pages that don't have their own (the same text as index.html). */
export const DEFAULT_DESCRIPTION =
  'Learn Angular 22 topic by topic. Every lesson pairs a live demo with the exact code behind it and an interview-ready answer.';

/**
 * The tags search engines and share cards read: description, canonical URL, og:title, og:url
 * and og:description. Set on every navigation, so each prerendered page carries its own.
 */
@Service()
export class PageMeta {
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  /** A new page: its title and URL, and a description (the default until a better one loads). */
  page(title: string, path: string, description = DEFAULT_DESCRIPTION): void {
    const url = `${APP_LINKS.site}${path}`;
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.canonical(url);
    this.describe(description);
  }

  /** Description and og:description: plain text, at most about 160 characters. */
  describe(markdown: string): void {
    const plain = plainText(markdown);
    // Notes can start with a glossary link to a lowercase word: "[[polling]] asks the server…"
    const text = clip(plain.charAt(0).toUpperCase() + plain.slice(1));
    this.meta.updateTag({ name: 'description', content: text });
    this.meta.updateTag({ property: 'og:description', content: text });
  }

  private canonical(url: string): void {
    const head = this.document.head;
    let link = head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}

// HELPERS

/** The "## Definition" paragraph of a lesson's notes.md. */
export function definitionOf(notes: string): string {
  return /^## Definition\s*\n([\s\S]*?)(?=\n## |$)/m.exec(notes)?.[1].trim() ?? '';
}

/** Notes markdown as plain text: [[slug|label]] → label, [text](url) → text, no ** or `. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\[\[[^\]|]*?\\?\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, (_, slug: string) => slug.replace(/-/g, ' '))
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Cut at a word before 160 characters, so search results show the whole text. */
export function clip(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:]$/, '')}…`;
}
