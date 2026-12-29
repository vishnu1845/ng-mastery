import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { addDays, dayOf } from '../platform/days';
import { StreakStore, streakOf } from './streak-store';

function loadStore(): StreakStore {
  TestBed.resetTestingModule();
  const store = TestBed.inject(StreakStore);
  TestBed.inject(ApplicationRef).tick();
  return store;
}

describe('Streak', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('counts days in a row, and today still has time', () => {
    const days = new Set(['2026-12-30', '2026-12-31', '2027-01-01']);
    expect(streakOf(days, '2027-01-01')).toBe(3);
    expect(streakOf(days, '2027-01-02')).toBe(3);
    expect(streakOf(days, '2027-01-03')).toBe(0);
    expect(streakOf(new Set(), '2027-01-01')).toBe(0);
  });

  it('goes on after a reload, once per day', () => {
    const today = dayOf(new Date());
    localStorage.setItem('ngm-days', JSON.stringify([addDays(today, -2), addDays(today, -1)]));
    const store = loadStore();
    expect(store.streak()).toBe(2);
    expect(store.doneToday()).toBe(false);
    store.practised();
    store.practised();
    expect(loadStore().streak()).toBe(3);
    expect(store.week().map(({ done }) => done)).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
  });

  it('survives broken storage', () => {
    localStorage.setItem('ngm-days', '{"no":"list"}');
    expect(loadStore().streak()).toBe(0);
  });
});
