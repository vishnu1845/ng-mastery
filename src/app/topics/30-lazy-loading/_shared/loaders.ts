import { Route, Routes } from '@angular/router';
import { HomePage, ShopPage } from '../../28-routing-basics/_shared/sandbox-pages';

/**
 * Lazy routes for the test apps. Each loader writes its name into `loaded` when it runs,
 * so we can see which "chunks" were downloaded and when.
 */
export function lazyRoutes(
  loaded: string[],
  extra: Partial<Record<string, Partial<Route>>> = {},
): Routes {
  const lazy = (path: string, kind: 'children' | 'component'): Route => ({
    path,
    ...(kind === 'children'
      ? {
          loadChildren: () => {
            loaded.push(path);
            return Promise.resolve([{ path: '', component: ShopPage }]);
          },
        }
      : {
          loadComponent: () => {
            loaded.push(path);
            return Promise.resolve(ShopPage);
          },
        }),
    ...extra[path],
  });
  return [
    { path: '', component: HomePage },
    lazy('admin', 'children'),
    lazy('reports', 'component'),
    lazy('settings', 'children'),
  ];
}

/** Lets the preloader (which starts after the first navigation) do its work. */
export const settle = () => new Promise((done) => setTimeout(done, 50));
