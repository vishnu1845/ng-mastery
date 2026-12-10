import { Component } from '@angular/core';
import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { OrderSummary } from './order-summary';
import { ShippingEstimate } from './shipping-estimate';

/** What the block shows: the data-state of each element that has one. */
function shown(fixture: ComponentFixture<unknown>): string {
  const host = fixture.nativeElement as HTMLElement;
  return [...host.querySelectorAll('[data-state]')]
    .map((el) => el.getAttribute('data-state'))
    .join(' + ');
}

/** A block that starts loading at once, for the Playthrough tests. */
@Component({
  selector: 'app-instant-summary',
  imports: [ShippingEstimate],
  template: `
    @defer (on immediate) {
      <app-shipping-estimate />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
class InstantSummary {}

describe('@defer in TestBed, Manual mode', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual }),
  );

  it('shows the placeholder and never triggers by itself', async () => {
    const fixture = TestBed.createComponent(OrderSummary);
    await fixture.whenStable();
    expect(shown(fixture)).toBe('placeholder');
  });

  it('renders each state when the test asks', async () => {
    const fixture = TestBed.createComponent(OrderSummary);
    const [block] = await fixture.getDeferBlocks();

    await block.render(DeferBlockState.Loading);
    expect(shown(fixture)).toBe('loading');

    await block.render(DeferBlockState.Complete);
    expect(shown(fixture)).toBe('content');
    expect(fixture.nativeElement.textContent).toContain('arrives Friday');
  });

  it('only moves forward: Loading after Complete changes nothing', async () => {
    const fixture = TestBed.createComponent(OrderSummary);
    const [block] = await fixture.getDeferBlocks();
    await block.render(DeferBlockState.Complete);
    await block.render(DeferBlockState.Loading);
    expect(shown(fixture)).toBe('content');
  });

  it('renders the @error block', async () => {
    const fixture = TestBed.createComponent(OrderSummary);
    const [block] = await fixture.getDeferBlocks();
    await block.render(DeferBlockState.Error);
    expect(shown(fixture)).toBe('error');
  });

  it('throws for a state the template has no block for', async () => {
    const fixture = TestBed.createComponent(InstantSummary);
    const [block] = await fixture.getDeferBlocks();
    await expect(block.render(DeferBlockState.Error)).rejects.toThrow(
      'Tried to render this defer block in the `Error` state, but there was no @error block defined in a template.',
    );
  });
});

describe('@defer in TestBed, Playthrough mode (the default)', () => {
  it('needs no setting: on immediate loads, and whenStable() waits for the chunk', async () => {
    const fixture = TestBed.createComponent(InstantSummary);
    await fixture.whenStable();
    expect(shown(fixture)).toBe('content');
  });

  it('runs real triggers: on viewport needs IntersectionObserver, which jsdom lacks', async () => {
    const printed = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Playthrough });
    const fixture = TestBed.createComponent(OrderSummary);

    // the test doesn't fail: the error is only printed, and the block stays on its placeholder
    expect(await fixture.whenStable()).toBe(true);
    expect(shown(fixture)).toBe('placeholder');
    expect(String(printed.mock.calls[0]?.[1])).toBe(
      'ReferenceError: IntersectionObserver is not defined',
    );
    printed.mockRestore();
  });
});
