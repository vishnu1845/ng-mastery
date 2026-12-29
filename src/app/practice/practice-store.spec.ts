import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PracticeStore } from './practice-store';

/** The store as a fresh page load sees it: it reads the browser's storage after the first render. */
function loadStore(): PracticeStore {
  TestBed.resetTestingModule();
  const store = TestBed.inject(PracticeStore);
  TestBed.inject(ApplicationRef).tick();
  return store;
}

describe('PracticeStore', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('keeps the status and the code of a challenge after a reload', () => {
    const store = loadStore();
    store.mark('counter', 'tried');
    store.mark('counter', 'solved');
    store.saveDraft('counter', 'my code');

    const reloaded = loadStore();
    expect(reloaded.statusOf('counter')).toBe('solved');
    expect(reloaded.draft('counter')).toBe('my code');
    expect(reloaded.solvedCount()).toBe(1);
  });

  it('counts challenges and exercises apart', () => {
    const store = loadStore();
    store.mark('counter', 'solved');
    store.mark('signals-basics/computed/the-total-never-changes', 'helped');
    store.mark('signals-basics/effect/three-changes-in-one-click', 'tried');
    expect(store.solvedCount()).toBe(1);
    expect(store.solvedExercises()).toBe(1);
  });

  it('never takes a solved challenge back', () => {
    const store = loadStore();
    store.mark('counter', 'solved');
    store.mark('counter', 'helped');
    store.mark('counter', 'tried');
    expect(store.statusOf('counter')).toBe('solved');
  });

  it.each(['not json', '[]', 'null', '{"counter":"hacked"}'])(
    'survives broken storage: %s',
    (raw) => {
      localStorage.setItem('ngm-practice', raw);
      expect(loadStore().solvedCount()).toBe(0);
    },
  );
});
