import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { Catalog, SearchResult, topicNumber } from '@topics/catalog';
import type { GlossaryTerm } from '@glossary/glossary-terms';
import type { AngularError } from '@errors/angular-errors';
import type { ChallengeInfo } from '@practice/challenge.model';

/**
 * Quick search (Ctrl/Cmd + K or "/"), built on the native <dialog> element:
 * focus trapping, Esc to close and the backdrop come from the browser.
 */
@Component({
  imports: [RouterLink, NgIcon],
  selector: 'app-command-palette',
  styleUrl: './command-palette.scss',
  templateUrl: './command-palette.html',
})
export class CommandPalette {
  private readonly catalog = inject(Catalog);
  private readonly router = inject(Router);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly query = signal('');
  protected readonly activeIndex = signal(0);

  /** Glossary terms, error codes and challenges, loaded the first time the palette opens. */
  private readonly terms = signal<readonly GlossaryTerm[]>([]);
  private readonly errors = signal<readonly AngularError[]>([]);
  private readonly challenges = signal<readonly ChallengeInfo[]>([]);

  /** Search results, or the first lessons as suggestions when the box is empty. */
  protected readonly results = computed<SearchResult[]>(() => {
    const query = this.query();
    if (query.trim())
      return [
        ...this.searchErrors(query),
        ...this.catalog.search(query, 7),
        ...this.searchChallenges(query),
        ...this.searchTerms(query),
      ].slice(0, 10);
    return this.catalog.lessonPath.slice(0, 6).map(({ topic, lesson, url }) => ({
      label: lesson.title,
      context: `${topicNumber(topic)} ${topic.title}`,
      url,
    }));
  });

  open(): void {
    const dialog = this.dialog().nativeElement;
    if (!dialog.open) dialog.showModal();
    if (!this.terms().length) {
      import('@glossary/glossary-terms').then(({ GLOSSARY }) => this.terms.set(GLOSSARY));
      import('@errors/angular-errors').then(({ ANGULAR_ERRORS }) =>
        this.errors.set(ANGULAR_ERRORS),
      );
      import('@practice/challenge-list').then(({ CHALLENGES }) => this.challenges.set(CHALLENGES));
    }
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.activeIndex.set(0);
  }

  protected onClosed(): void {
    this.query.set('');
    this.activeIndex.set(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.results().length;
    if (!count) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.activeIndex.update((index) => (index + step + count) % count);
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      this.router.navigateByUrl(this.results()[this.activeIndex()].url);
      this.close();
    }
  }

  /** Only a code finds an error ("ng0201", "NG8004: No pipe…"), so words still find lessons first. */
  private searchErrors(query: string): SearchResult[] {
    const code = query.toUpperCase().match(/\b(?:NG|TS)\d{4,5}\b/)?.[0];
    const entry = code && this.errors().find((item) => item.code === code);
    return entry
      ? [
          {
            label: `${entry.code} ${entry.title}`,
            context: 'Errors',
            url: `/errors/${code.toLowerCase()}`,
          },
        ]
      : [];
  }

  private searchChallenges(query: string): SearchResult[] {
    const term = query.trim().toLowerCase();
    return this.challenges()
      .filter(({ title, summary }) => `${title} ${summary}`.toLowerCase().includes(term))
      .slice(0, 3)
      .map(({ title, slug }) => ({ label: title, context: 'Practice', url: `/practice/${slug}` }));
  }

  private searchTerms(query: string): SearchResult[] {
    const term = query.trim().toLowerCase();
    return this.terms()
      .filter((entry) => entry.term.toLowerCase().includes(term))
      .map((entry) => ({ label: entry.term, context: 'Glossary', url: `/glossary/${entry.slug}` }));
  }
}
