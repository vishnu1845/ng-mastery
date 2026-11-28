import { Component, computed, signal, VERSION } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ANGULAR_ERRORS, errorUrl } from '@errors/angular-errors';
import { ERROR_KINDS, KIND_ORDER, searchErrors, unknownCodes } from '@errors/error-kinds';
import { inlineCode } from '@glossary/inline-code';

/** Every error the lessons run into, grouped by when it shows up, with a paste-your-error search. */
@Component({
  imports: [RouterLink],
  selector: 'app-error-index',
  styleUrl: './error-index.scss',
  templateUrl: './error-index.html',
})
export default class ErrorIndex {
  protected readonly total = ANGULAR_ERRORS.length;
  protected readonly version = VERSION.full;
  protected readonly query = signal('');

  protected readonly groups = computed(() => {
    const matches = searchErrors(ANGULAR_ERRORS, this.query());
    return KIND_ORDER.map((kind) => ({
      kind,
      ...ERROR_KINDS[kind],
      entries: matches
        .filter((entry) => entry.kind === kind)
        .map((entry) => ({
          ...entry,
          url: errorUrl(entry.code),
          summaryParts: inlineCode(entry.summary),
        })),
    })).filter((group) => group.entries.length);
  });

  /** A pasted code we have no page for: point to Angular's own list instead. */
  protected readonly missing = computed(() => unknownCodes(ANGULAR_ERRORS, this.query()));
}
