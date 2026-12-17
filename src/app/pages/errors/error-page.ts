import { Component, computed, inject, input, VERSION } from '@angular/core';
import { Location, NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { AngularError, errorUrl, findError, ANGULAR_ERRORS } from '@errors/angular-errors';
import { ERROR_KINDS } from '@errors/error-kinds';
import { CodeBlock } from '@shared/ui/code-block/code-block';
import { Markdown } from '@shared/ui/markdown/markdown';
import { Catalog, topicNumber } from '@topics/catalog';
import { ErrorRunner } from './error-runner';
import { notFoundStatus } from '@core/seo/not-found-status';

/** One error: the message, why it happens, broken vs fixed code, and a live run for runtime errors. */
@Component({
  imports: [RouterLink, NgTemplateOutlet, NgIcon, Markdown, CodeBlock, ErrorRunner],
  selector: 'app-error-page',
  styleUrl: './error-page.scss',
  templateUrl: './error-page.html',
})
export default class ErrorPage {
  private readonly catalog = inject(Catalog);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  /** From the URL, /errors/:code (bound by withComponentInputBinding). */
  readonly code = input.required<string>();

  protected readonly version = VERSION.full;
  protected readonly entry = computed(() => findError(this.code()));

  constructor() {
    notFoundStatus(() => !this.entry());
  }
  protected readonly kind = computed(() => {
    const entry = this.entry();
    return entry ? ERROR_KINDS[entry.kind] : undefined;
  });

  protected readonly lessons = computed(() =>
    (this.entry()?.lessons ?? []).flatMap((url) => {
      const ref = this.catalog.lessonPath.find((item) => item.url === url);
      return ref
        ? [{ url, title: ref.lesson.title, topic: `${topicNumber(ref.topic)} ${ref.topic.title}` }]
        : [];
    }),
  );

  protected readonly related = computed(() =>
    (this.entry()?.related ?? [])
      .map(findError)
      .filter((entry): entry is AngularError => !!entry)
      .map((entry) => ({ ...entry, url: errorUrl(entry.code) })),
  );

  /** Previous and next code, so the index can be read like a book. */
  protected readonly neighbours = computed(() => {
    const index = ANGULAR_ERRORS.findIndex((entry) => entry.code === this.entry()?.code);
    const at = (i: number) => {
      const entry = ANGULAR_ERRORS[i];
      return entry ? { code: entry.code, title: entry.title, url: errorUrl(entry.code) } : null;
    };
    return index === -1
      ? { previous: null, next: null }
      : { previous: at(index - 1), next: at(index + 1) };
  });

  protected readonly cameFromPage = computed(() => {
    const previous = this.router.lastSuccessfulNavigation()?.previousNavigation?.finalUrl;
    return !!previous;
  });

  /** "_Badge" in a message is worth one sentence, or readers search their code for the underscore. */
  protected renamedClass(message: string): string | null {
    return message.match(/(?<![\w$])_([A-Z]\w*)/)?.[0] ?? null;
  }

  protected goBack(): void {
    this.location.back();
  }
}
