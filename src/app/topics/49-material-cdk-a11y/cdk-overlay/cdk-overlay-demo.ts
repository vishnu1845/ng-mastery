import {
  ConnectedPosition,
  createBlockScrollStrategy,
  createCloseScrollStrategy,
  createFlexibleConnectedPositionStrategy,
  createGlobalPositionStrategy,
  createOverlayRef,
  NoopScrollStrategy,
  OverlayConfig,
  OverlayRef,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { ChangeDetectionStrategy, Component, inject, Injector } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { ToppingPicker } from './topping-picker';

// PROBES

@Component({
  selector: 'app-order-ready',
  template: `<p class="order-ready">Order ready: table 7</p>`,
  styles: `
    .order-ready {
      margin: 0;
      padding: 8px 12px;
      background: var(--raised);
      border: 1px solid var(--border-strong);
    }
  `,
})
class OrderReady {}

// MEASURING

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const BELOW_THEN_ABOVE: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
];

/** A fixed button at the top or the bottom of the screen, for the overlay to attach to. */
function originAt(where: 'top' | 'bottom'): HTMLElement {
  const origin = document.createElement('button');
  origin.textContent = 'Toppings';
  origin.style.cssText = `position:fixed;left:16px;${where}:8px`;
  document.body.append(origin);
  return origin;
}

@Component({
  selector: 'app-cdk-overlay-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, ToppingPicker],
  templateUrl: './cdk-overlay-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class CdkOverlayDemo {
  private readonly injector = inject(Injector);

  /** Creates an overlay, shows the probe in it, runs `read` and always cleans up. */
  private async overlay(
    config: OverlayConfig,
    read: (ref: OverlayRef) => string | Promise<string>,
  ): Promise<string> {
    const ref = createOverlayRef(this.injector, config);
    try {
      ref.attach(new ComponentPortal(OrderReady));
      await wait(0);
      return await read(ref);
    } finally {
      ref.dispose();
    }
  }

  /** Which position a connected overlay picks for a button at the top or bottom of the screen. */
  private async side(where: 'top' | 'bottom'): Promise<string> {
    const origin = originAt(where);
    const strategy = createFlexibleConnectedPositionStrategy(this.injector, origin).withPositions(
      BELOW_THEN_ABOVE,
    );
    const change = firstValueFrom(strategy.positionChanges);
    try {
      return await this.overlay({ positionStrategy: strategy }, async () =>
        (await change).connectionPair.originY === 'bottom' ? 'below' : 'above',
      );
    } finally {
      origin.remove();
    }
  }

  protected readonly cases: Case[] = [
    {
      code: 'createOverlayRef(injector, {}): where the overlay lives',
      run: () =>
        this.overlay({}, (ref) => {
          const host = ref.hostElement;
          return `host: popover="${host.getAttribute('popover')}", :popover-open ${host.matches(':popover-open')} · inside .cdk-overlay-container: ${host.parentElement!.classList.contains('cdk-overlay-container')}, a child of <body>: ${host.parentElement!.parentElement === document.body}`;
        }),
    },
    {
      code: '{ usePopover: false }: the old way',
      run: () =>
        this.overlay({ usePopover: false }, (ref) => {
          const container = ref.hostElement.parentElement!;
          return `popover attribute: ${ref.hostElement.getAttribute('popover')} · in the top layer: ${ref.hostElement.matches(':popover-open')} · relies on the container's z-index: ${getComputedStyle(container).zIndex}`;
        }),
    },
    {
      code: 'new OverlayConfig(): the defaults',
      run: () => {
        const config = new OverlayConfig();
        return `hasBackdrop: ${config.hasBackdrop}, backdropClass: '${config.backdropClass}', scrollStrategy is NoopScrollStrategy: ${config.scrollStrategy instanceof NoopScrollStrategy}, disposeOnNavigation: ${config.disposeOnNavigation}`;
      },
    },
    {
      code: 'Positions [below, above] for a button at the top, then at the bottom of the screen',
      run: async () => `top: ${await this.side('top')} · bottom: ${await this.side('bottom')}`,
    },
    {
      code: 'createGlobalPositionStrategy(injector).centerHorizontally().top("40px")',
      run: () =>
        this.overlay(
          {
            positionStrategy: createGlobalPositionStrategy(this.injector)
              .centerHorizontally()
              .top('40px'),
          },
          (ref) => {
            const pane = ref.overlayElement.getBoundingClientRect();
            const gap = Math.abs(pane.left - (innerWidth - pane.right));
            return `top: ${Math.round(pane.top)}px · centered (left and right gaps within 1px): ${gap <= 1}`;
          },
        ),
    },
    {
      code: '{ hasBackdrop: true }: where the backdrop goes, with and without the popover',
      run: async () => {
        const place = (ref: OverlayRef) =>
          ref.backdropElement!.parentElement === ref.hostElement
            ? 'inside the host'
            : 'before the host';
        const popover = await this.overlay({ hasBackdrop: true }, place);
        const old = await this.overlay({ hasBackdrop: true, usePopover: false }, place);
        return `popover: ${popover} · usePopover false: ${old}`;
      },
    },
    {
      code: 'outsidePointerEvents(): a click inside the panel, then one outside',
      run: () =>
        this.overlay({}, async (ref) => {
          let outside = 0;
          const subscription = ref.outsidePointerEvents().subscribe(() => outside++);
          ref.overlayElement.querySelector('p')!.click();
          const afterInside = outside;
          document.querySelector('main')!.click();
          subscription.unsubscribe();
          return `after the inside click: ${afterInside} · after the outside click: ${outside}`;
        }),
    },
    {
      code: 'scrollStrategy: createBlockScrollStrategy(injector), while open and after close',
      run: async () => {
        const blocked = () => document.documentElement.classList.contains('cdk-global-scrollblock');
        const open = await this.overlay(
          { scrollStrategy: createBlockScrollStrategy(this.injector) },
          () => `${blocked()}`,
        );
        return `<html> has cdk-global-scrollblock while open: ${open} · after close: ${blocked()}`;
      },
    },
    {
      code: 'scrollStrategy: createCloseScrollStrategy(injector), then the page scrolls',
      run: () =>
        this.overlay({ scrollStrategy: createCloseScrollStrategy(this.injector) }, async (ref) => {
          const before = ref.hasAttached();
          document.dispatchEvent(new Event('scroll'));
          await wait(0);
          return `attached before: ${before} · after one scroll event: ${ref.hasAttached()}`;
        }),
    },
    {
      code: 'Two overlays at the same spot: which one is on top',
      run: async () => {
        const centered = () =>
          createGlobalPositionStrategy(this.injector).centerHorizontally().top('40px');
        const first = createOverlayRef(this.injector, { positionStrategy: centered() });
        const second = createOverlayRef(this.injector, { positionStrategy: centered() });
        try {
          first.attach(new ComponentPortal(OrderReady));
          second.attach(new ComponentPortal(OrderReady));
          await wait(0);
          const rect = second.overlayElement.getBoundingClientRect();
          const hit = document.elementFromPoint(rect.left + 5, rect.top + 5);
          return `the second one: ${second.overlayElement.contains(hit)} · the first one: ${first.overlayElement.contains(hit)}`;
        } finally {
          first.dispose();
          second.dispose();
        }
      },
    },
    {
      code: ".withPopoverLocation('inline'): where the host goes",
      run: async () => {
        const origin = originAt('top');
        const strategy = createFlexibleConnectedPositionStrategy(this.injector, origin)
          .withPositions(BELOW_THEN_ABOVE)
          .withPopoverLocation('inline');
        try {
          return await this.overlay({ positionStrategy: strategy }, (ref) => {
            const next = origin.nextElementSibling === ref.hostElement;
            return `right after the origin button: ${next} · inside .cdk-overlay-container: ${!!ref.hostElement.closest('.cdk-overlay-container')}`;
          });
        } finally {
          origin.remove();
        }
      },
    },
    {
      code: 'overlayRef.dispose(): the host and the container',
      run: async () => {
        const ref = createOverlayRef(this.injector, {});
        ref.attach(new ComponentPortal(OrderReady));
        const host = ref.hostElement;
        ref.dispose();
        await wait(0);
        return `host still in the page: ${host.isConnected} · .cdk-overlay-container still in <body>: ${!!document.body.querySelector(':scope > .cdk-overlay-container')}`;
      },
    },
  ];
}
