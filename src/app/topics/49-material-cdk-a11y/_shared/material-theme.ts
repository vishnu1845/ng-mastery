import { DOCUMENT, inject } from '@angular/core';

const ID = 'material-theme';

/**
 * Adds the topic's Material theme (material-theme.scss, built as material-theme.css) to the page
 * once, and resolves when it has loaded. Call it in a constructor. On the server the link goes
 * into the prerendered page, so the theme is there before the app starts.
 */
export function useMaterialTheme(): Promise<void> {
  const document = inject(DOCUMENT);
  let link = document.getElementById(ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = ID;
    link.rel = 'stylesheet';
    link.href = 'material-theme.css';
    document.head.appendChild(link);
  }
  if (typeof window === 'undefined' || link.sheet) return Promise.resolve();
  const loading = link;
  return new Promise((resolve) => {
    loading.addEventListener('load', () => resolve(), { once: true });
    loading.addEventListener('error', () => resolve(), { once: true });
  });
}
