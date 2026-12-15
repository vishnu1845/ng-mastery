import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MenuBoard } from './menu-board';
import { OrderCardHarness } from './order-card-harness';

describe('MenuBoard with harnesses', () => {
  it('orders gyoza through the harness', async () => {
    const fixture = TestBed.createComponent(MenuBoard);
    const loader = TestbedHarnessEnvironment.loader(fixture);

    const gyoza = await loader.getHarness(OrderCardHarness.with({ name: 'Gyoza' }));
    await gyoza.order();

    expect(await gyoza.getTotal()).toBe('1 × 450 = 450 yen');
    expect(fixture.componentInstance.last()?.name).toBe('Gyoza');
  });
});
