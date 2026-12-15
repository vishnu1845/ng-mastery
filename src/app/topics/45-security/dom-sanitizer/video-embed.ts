import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

/** The only player this site embeds. Anything else is refused, never trusted. */
export const PLAYER = 'https://www.youtube-nocookie.com/embed/';

/** Embeds a video. Checks the URL first, and only then tells Angular to trust it. */
@Component({
  selector: 'app-video-embed',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (src(); as src) {
      <iframe [src]="src" title="Video" width="320" height="180"></iframe>
    } @else {
      <p class="refused">Refused: not a {{ player }} URL</p>
    }
  `,
})
export class VideoEmbed {
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly player = PLAYER;
  readonly url = input('');

  protected readonly src = computed<SafeResourceUrl | null>(() => {
    const url = this.url();
    const allowed = url.startsWith(PLAYER) && /^[\w-]{11}$/.test(url.slice(PLAYER.length));
    return allowed ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });
}
