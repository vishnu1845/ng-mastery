import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RamenCounter, RamenPrices } from './ramen-counter';

// A real test file: `npm test` runs it with Vitest. The lesson's demo runs the same steps
// with TestBed in your browser.

describe('RamenCounter', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RamenCounter],
      providers: [{ provide: RamenPrices, useValue: { perBowl: 1000 } }],
    });
  });

  it('shows the customer from the input', async () => {
    const fixture = TestBed.createComponent(RamenCounter);
    fixture.componentRef.setInput('customer', 'Goku');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.title').textContent).toBe("Goku's order");
  });

  it('adds a bowl on click and uses the fake price', async () => {
    const fixture = TestBed.createComponent(RamenCounter);
    await fixture.whenStable();

    fixture.debugElement.query(By.css('button')).nativeElement.click();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.bowls').textContent).toBe('Bowls: 1');
    expect(fixture.nativeElement.querySelector('.total').textContent).toBe('Total: 1000 yen');
  });
});
