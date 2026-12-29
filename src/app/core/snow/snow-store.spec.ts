import { TestBed } from '@angular/core/testing';
import { isSnowSeason, SnowStore } from './snow-store';

describe('SnowStore', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('knows the season', () => {
    expect(isSnowSeason(new Date(2026, 11, 1))).toBe(true);
    expect(isSnowSeason(new Date(2027, 0, 15))).toBe(true);
    expect(isSnowSeason(new Date(2027, 0, 16))).toBe(false);
    expect(isSnowSeason(new Date(2026, 10, 30))).toBe(false);
  });

  it('turns snow on and off, and saves the choice', () => {
    const snow = TestBed.inject(SnowStore);
    const before = snow.snowing();

    snow.toggle();
    expect(snow.snowing()).toBe(!before);
    expect(localStorage.getItem('ngm-snow')).toBe(before ? 'off' : 'on');

    snow.toggle();
    expect(snow.snowing()).toBe(before);
  });
});
