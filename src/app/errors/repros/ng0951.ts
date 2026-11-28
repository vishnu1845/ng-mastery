import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { render, ReproPair } from './repro';

// BROKEN: the input exists only while open, but the query is .required
@Component({ selector: 'app-search', template: '@if (open()) { <input #box /> }' })
class Search {
  readonly open = signal(false);
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  focus(): void {
    this.box().nativeElement.focus();
  }
}

// FIXED: an optional query, undefined while closed
@Component({ selector: 'app-search-fixed', template: '@if (open()) { <input #box /> }' })
class SearchFixed {
  readonly open = signal(false);
  private readonly box = viewChild<ElementRef<HTMLInputElement>>('box');

  focus(): void {
    this.box()?.nativeElement.focus();
  }
}

export default [
  {
    broken: (env) => render(Search, env, (ref) => ref.instance.focus()),
    fixed: (env) => render(SearchFixed, env, (ref) => ref.instance.focus()),
  },
] satisfies ReproPair[];
