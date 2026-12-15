import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Highlight } from './highlight';
import { YenPipe } from './yen.pipe';

describe('YenPipe', () => {
  it('formats yen', () => {
    expect(new YenPipe().transform(1234.4)).toBe('¥1,234');
    expect(new YenPipe().transform(null)).toBe('—');
  });
});

describe('Highlight', () => {
  @Component({
    imports: [Highlight],
    template: `<p appHighlight="gold">Ramen</p>
      <p appHighlight>Gyoza</p>
      <p>Tea</p>`,
  })
  class Host {}

  it('paints only its hosts', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const painted = fixture.debugElement.queryAll(By.directive(Highlight));

    expect(painted.map((p) => p.nativeElement.style.backgroundColor)).toEqual(['gold', 'yellow']);
  });
});
