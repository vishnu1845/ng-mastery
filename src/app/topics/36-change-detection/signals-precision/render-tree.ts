import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  Injectable,
  signal,
  viewChild,
} from '@angular/core';
import { RenderCount } from '../_shared/render-count';

/** The tree's state: a count, a title, and something computed from the count. */
@Injectable()
export class TreeStore {
  readonly count = signal(0);
  readonly title = signal('Team 7');
  readonly parity = computed(() => (this.count() % 2 === 0 ? 'even' : 'odd'));
}

// LEAF A: reads the count signal
@Component({
  selector: 'app-leaf-a',
  template: '<p class="node">Leaf A · count {{ store.count() }} · ran {{ renders.hit() }}×</p>',
  styleUrl: './render-tree.scss',
})
export class LeafA {
  protected readonly store = inject(TreeStore);
  readonly renders = new RenderCount();
}

// LEAF B: a plain field, changed by its own button
@Component({
  selector: 'app-leaf-b',
  template: `
    <p class="node">
      Leaf B · note "{{ note }}" · ran {{ renders.hit() }}×
      <button type="button" class="btn btn-ghost" (click)="note = 'clicked'">Click</button>
    </p>
  `,
  styleUrl: './render-tree.scss',
})
export class LeafB {
  note = 'start';
  readonly renders = new RenderCount();
  readonly cdr = inject(ChangeDetectorRef);
}

// LEAF C: Eager, reads nothing that changes
@Component({
  selector: 'app-leaf-c',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- compared on purpose
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p class="node">Leaf C (Eager) · ran {{ renders.hit() }}×</p>',
  styleUrl: './render-tree.scss',
})
export class LeafC {
  readonly renders = new RenderCount();
}

/** The middle: reads the title. */
@Component({
  selector: 'app-tree-panel',
  imports: [LeafA, LeafB, LeafC],
  template: `
    <p class="node">Panel · {{ store.title() }} · ran {{ renders.hit() }}×</p>
    <div class="children">
      <app-leaf-a />
      <app-leaf-b />
      <app-leaf-c />
    </div>
  `,
  styleUrl: './render-tree.scss',
})
export class TreePanel {
  protected readonly store = inject(TreeStore);
  readonly renders = new RenderCount();
  readonly a = viewChild.required(LeafA);
  readonly b = viewChild.required(LeafB);
  readonly c = viewChild.required(LeafC);
}

/** The root: reads the parity, computed from the count. Every component here is OnPush but C. */
@Component({
  selector: 'app-render-tree',
  imports: [TreePanel],
  providers: [TreeStore],
  template: `
    <p class="node">App · count is {{ store.parity() }} · ran {{ renders.hit() }}×</p>
    <div class="children">
      <app-tree-panel />
    </div>
  `,
  styleUrl: './render-tree.scss',
})
export class RenderTree {
  readonly store = inject(TreeStore);
  readonly renders = new RenderCount();
  readonly panel = viewChild.required(TreePanel);

  /** How many times each template ran: App · Panel · A · B · C. */
  counts(): number[] {
    const panel = this.panel();
    return [
      this.renders,
      panel.renders,
      panel.a().renders,
      panel.b().renders,
      panel.c().renders,
    ].map((count) => count.value);
  }
}
