import { Dir, Direction, Directionality } from '@angular/cdk/bidi';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

/** Reads the closest direction from the CDK: the nearest [dir] element, or the page. */
@Component({
  selector: 'app-direction-reader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `Directionality says: {{ direction.valueSignal() }}`,
})
export class DirectionReader {
  protected readonly direction = inject(Directionality);
}

/**
 * An order row laid out with logical CSS (inline-start, inline-end), next to one with physical
 * CSS (left, right). Only the logical one mirrors when the direction becomes rtl.
 */
@Component({
  selector: 'app-direction-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Dir, DirectionReader],
  template: `
    <button type="button" class="btn" (click)="flip()">
      Switch to {{ dir() === 'ltr' ? 'right-to-left' : 'left-to-right' }}
    </button>
    <div class="card" [dir]="dir()" data-testid="card">
      <p class="label">Logical CSS</p>
      <div class="order logical">
        <span class="avatar">N</span>
        <span class="name">Naruto · طلب رامن</span>
        <span class="price">€9.50</span>
        <span class="next" aria-hidden="true">➜</span>
      </div>
      <p class="label">Physical CSS</p>
      <div class="order physical">
        <span class="avatar">N</span>
        <span class="name">Naruto · طلب رامن</span>
        <span class="price">€9.50</span>
        <span class="next" aria-hidden="true">➜</span>
      </div>
      <p class="reader"><app-direction-reader /></p>
    </div>
  `,
  styles: `
    .card {
      margin-top: 12px;
    }
    .label {
      margin: 8px 0 4px;
      color: var(--text-muted);
      font-size: var(--fs-xs);
    }
    .order {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px;
      border: 1px solid var(--border);
      border-radius: 8px;
    }
    .avatar {
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--surface-2);
    }
    .name {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    /* LOGICAL: start and end follow the direction */
    .logical {
      border-inline-start: 4px solid var(--accent);
    }
    .logical .price {
      margin-inline-start: auto;
    }
    [dir='rtl'] .logical .next {
      transform: scaleX(-1);
    }

    /* PHYSICAL: left is left, whatever the language */
    .physical {
      border-left: 4px solid var(--accent);
    }
    .physical .price {
      margin-left: auto;
    }
  `,
})
export class DirectionCard {
  protected readonly dir = signal<Direction>('ltr');

  protected flip(): void {
    this.dir.update((value) => (value === 'ltr' ? 'rtl' : 'ltr'));
  }
}
