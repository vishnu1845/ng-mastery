import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { APP_LINKS } from '@core/app-links';
import { drawCard, type SolvedCard } from './draw-card';

/** "I solved this": a picture and a text for a LinkedIn post, made in the browser. */
@Component({
  imports: [NgIcon],
  selector: 'app-share-solved',
  styleUrl: './share-solved.scss',
  template: `
    <canvas
      #canvas
      role="img"
      [attr.aria-label]="'I solved ' + card().title + ' on NgMastery'"
    ></canvas>
    <p class="post">{{ post() }}</p>
    <div class="actions">
      <button type="button" class="btn-primary" (click)="share()">
        {{ canShareFiles ? 'Share' : 'Download the picture' }}
      </button>
      <button type="button" (click)="copy()">
        <ng-icon [name]="copied() ? 'lucideCheck' : 'lucideCopy'" aria-hidden="true" />
        {{ copied() ? 'Copied' : 'Copy the text' }}
      </button>
    </div>
  `,
})
export class ShareSolved {
  readonly card = input.required<SolvedCard>();
  /** The address of the challenge: "/practice/counter". */
  readonly path = input.required<string>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  protected readonly post = computed(
    () =>
      `I solved "${this.card().title}" on NgMastery. Real Angular in the browser, checked by the real compiler. Try it: ${APP_LINKS.site}${this.path()}`,
  );
  protected readonly copied = signal(false);

  /** Phones open their share sheet; a desktop browser downloads the picture. */
  protected readonly canShareFiles =
    typeof navigator !== 'undefined' &&
    !!navigator.canShare?.({ files: [new File([], 'solved.png', { type: 'image/png' })] });

  constructor() {
    afterRenderEffect({ write: () => void drawCard(this.canvas().nativeElement, this.card()) });
  }

  protected async share(): Promise<void> {
    const blob = await new Promise<Blob>((resolve) =>
      this.canvas().nativeElement.toBlob((result) => resolve(result!), 'image/png'),
    );
    const file = new File([blob], 'ngmastery-solved.png', { type: 'image/png' });
    if (this.canShareFiles) {
      // Closing the share sheet rejects: nothing to do then
      await navigator.share({ files: [file], text: this.post() }).catch(() => undefined);
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.post());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1500);
  }
}
