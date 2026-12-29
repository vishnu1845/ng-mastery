import { addDays } from '@core/platform/days';
import { CHALLENGES } from './challenge-list';
import { pickForDay } from './daily';

describe('Challenge of the day', () => {
  it('shows every challenge once before one comes back, for any list length', () => {
    for (const length of [1, 2, 6, CHALLENGES.length, 55]) {
      const items = Array.from({ length }, (_, index) => index);
      const picked = items.map((index) => pickForDay(items, addDays('2027-01-01', index)));
      expect(new Set(picked).size, `${length} items`).toBe(length);
    }
  });

  it('rarely stays in one section two days in a row', () => {
    const groups = CHALLENGES.map((_, i) => pickForDay(CHALLENGES, addDays('2027-02-01', i)).group);
    const repeats = groups.filter((group, index) => group === groups[index - 1]).length;
    expect(repeats).toBeLessThan(CHALLENGES.length / 5);
  });
});
