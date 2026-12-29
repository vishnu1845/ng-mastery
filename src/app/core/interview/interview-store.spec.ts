import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { addDays, dayOf, daysBetween } from '../platform/days';
import { InterviewStore, nextReview, type Review } from './interview-store';

const KEY = 'ngm-interview';

function loadStore(): InterviewStore {
  TestBed.resetTestingModule();
  const store = TestBed.inject(InterviewStore);
  TestBed.inject(ApplicationRef).tick();
  return store;
}

describe('Interview reviews', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('bring a missed question back after 1, 3 and 7 days, then leave it alone', () => {
    let review: Review = nextReview(undefined, 'revise', '2027-01-01');
    expect(review.due).toBe('2027-01-02');
    review = nextReview(review, 'knew', '2027-01-02');
    expect(review.due).toBe('2027-01-05');
    review = nextReview(review, 'knew', '2027-01-05');
    expect(review.due).toBe('2027-01-12');
    review = nextReview(review, 'knew', '2027-01-12');
    expect(review).toEqual({ mark: 'knew' });
  });

  it('start again after another miss, and never plan a question that was known at once', () => {
    const second = nextReview({ mark: 'knew', step: 2, due: '2027-01-12' }, 'revise', '2027-01-12');
    expect(second).toEqual({ mark: 'revise', step: 0, due: '2027-01-13' });
    expect(nextReview(undefined, 'knew', '2027-01-01')).toEqual({ mark: 'knew' });
  });

  it('are due from their day on, after a reload too', () => {
    const today = dayOf(new Date());
    loadStore().answer('a/late', 'revise');
    const saved = JSON.parse(localStorage.getItem(KEY)!);
    expect(saved['a/late'].due).toBe(addDays(today, 1));
    expect(loadStore().due()).toEqual([]);

    saved['a/late'].due = today;
    saved['a/older'] = { mark: 'revise', step: 0, due: addDays(today, -3) };
    localStorage.setItem(KEY, JSON.stringify(saved));
    expect(loadStore().due()).toEqual(['a/older', 'a/late']);
  });

  it('keep the marks saved by the first version of the site', () => {
    localStorage.setItem(KEY, '{"a/one":"knew","a/two":"revise","a/bad":"hacked"}');
    const store = loadStore();
    expect(store.tally('a')).toEqual({ knew: 1, revise: 1 });
    expect(store.due()).toEqual(['a/two']);
  });

  it('clear when the same mark is pressed again', () => {
    const store = loadStore();
    store.toggle('a/one', 'knew');
    store.toggle('a/one', 'knew');
    expect(store.markOf('a/one')).toBeUndefined();
    expect(localStorage.getItem(KEY)).toBe('{}');
  });
});

describe('Days', () => {
  it('cross months, leap days and clock changes', () => {
    expect(addDays('2027-12-31', 1)).toBe('2028-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-03-28', 1)).toBe('2027-03-29');
    expect(daysBetween('2027-01-01', '2027-02-01')).toBe(31);
  });
});
