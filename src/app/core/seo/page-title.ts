import { inject, PendingTasks, Service } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import type { Lesson } from '../models/topic.model';
import { definitionOf, PageMeta } from './page-meta';

const APP_NAME = 'NgMastery';

/** Route data: a description that needs loading, like a glossary term's (see app.routes.ts). */
export type Describe = (route: ActivatedRouteSnapshot) => Promise<string>;

/**
 * Adds the app name to every route title: "switchMap | RxJS Operators: Flattening | NgMastery".
 * Also sets the page's description, canonical URL and share tags (PageMeta): from route data
 * `description`, a `describe` function, or a lesson's "Definition". Server rendering waits for it
 * (PendingTasks), so every prerendered page carries its own.
 */
@Service()
export class PageTitle extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(PageMeta);
  private readonly pendingTasks = inject(PendingTasks);
  private navigation = 0;

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const page = this.buildTitle(snapshot);
    const title = page ? `${page} | ${APP_NAME}` : APP_NAME;
    this.title.setTitle(title);
    const navigation = ++this.navigation;

    // A page that sets its own tags says so with route data `ownMeta` (the SEO lesson's product page)
    const leaf = lastChild(snapshot.root);
    if (leaf.pathFromRoot.some((item) => item.routeConfig?.data?.['ownMeta'])) return;

    // The deepest route whose own config describes the page. Not `route.data`: since v22 every
    // child inherits its parents' data ('always'), so a demo's child routes would match too
    const route =
      [...leaf.pathFromRoot].reverse().find((item) => describes(item.routeConfig?.data)) ?? leaf;
    // Canonical URL: that route's, so a demo's child pages point search engines at the lesson
    const path = `/${route.pathFromRoot.flatMap((item) => item.url.map((part) => part.path)).join('/')}`;
    this.meta.page(title, path, route.data['description'] as string | undefined);

    const lesson = route.data['lesson'] as Lesson | undefined;
    const describe: Describe | undefined = lesson
      ? async () => definitionOf((await lesson.notes()).default)
      : route.data['describe'];
    if (!describe) return;

    this.pendingTasks.run(async () => {
      const text = await describe(route);
      // A newer page may have opened while this one loaded
      if (text && navigation === this.navigation) this.meta.describe(text);
    });
  }
}

function lastChild(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return route.firstChild ? lastChild(route.firstChild) : route;
}

function describes(data: Record<string, unknown> = {}): boolean {
  return 'description' in data || 'describe' in data || 'lesson' in data;
}
