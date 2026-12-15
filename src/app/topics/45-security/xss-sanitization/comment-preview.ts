import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Shows a user's comment three ways: as text, as HTML, and as a link. */
@Component({
  selector: 'app-comment-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="as-text">{{ comment() }}</p>
    <div class="as-html" [innerHTML]="comment()"></div>
    <a class="as-link" [href]="website()">{{ author() }}'s website</a>
  `,
})
export class CommentPreview {
  readonly author = input('Mikasa');
  readonly comment = input('');
  readonly website = input('https://example.com');
}
