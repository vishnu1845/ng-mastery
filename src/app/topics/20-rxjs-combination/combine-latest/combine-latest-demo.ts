import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, combineLatest, map, NEVER, startWith } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { emitEvery, LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { joined, outcome } from '../_shared/requests';
import { visibleProducts } from './products';

@Component({
  imports: [MarblePlayer, CaseList, ReactiveFormsModule, AsyncPipe],
  selector: 'app-combine-latest-demo',
  styleUrl: './combine-latest-demo.scss',
  templateUrl: './combine-latest-demo.html',
})
export default class CombineLatestDemo {
  protected readonly lanes = (): LaneSpec[] => {
    const a$ = emitEvery(['a1', 'a2', 'a3', 'a4'], 400);
    const b$ = emitEvery(['b1', 'b2', 'b3'], 700);
    return [
      { code: 'a$ (every 400 ms)', source$: a$, input: true },
      { code: 'b$ (every 700 ms)', source$: b$, input: true },
      { code: 'combineLatest([a$, b$])', source$: combineLatest([a$, b$]), show: joined },
    ];
  };

  // A LIVE FILTER: three form controls, one list
  protected readonly category = new FormControl('All', { nonNullable: true });
  protected readonly sort = new FormControl('low', { nonNullable: true });
  protected readonly search = new FormControl('', { nonNullable: true });
  // map's index counts the emissions, so the template can show both
  protected readonly view$ = visibleProducts(this.category, this.sort, this.search).pipe(
    map((products, index) => ({ products, emissions: index + 1 })),
  );

  // THE TRAPS
  protected readonly cases: Case[] = [
    {
      code: 'combineLatest([a$, NEVER])   // one source never emits',
      run: () => outcome(combineLatest([emitEvery(['a1', 'a2'], 200), NEVER]), 1000),
    },
    {
      code: "combineLatest([a$, NEVER.pipe(startWith('b0'))])",
      run: () =>
        outcome(combineLatest([emitEvery(['a1', 'a2'], 200), NEVER.pipe(startWith('b0'))]), 1000),
    },
    {
      code: 'x = BehaviorSubject(1), y = BehaviorSubject(10)\ncombineLatest([x, y]); x.next(2); y.next(20);',
      run: () => {
        const x = new BehaviorSubject(1);
        const y = new BehaviorSubject(10);
        const got: string[] = [];
        combineLatest([x, y]).subscribe((pair) => got.push(pair.join('+')));
        x.next(2);
        y.next(20);
        return `emitted ${got.length} times: ${got.join(', ')}`;
      },
    },
    {
      code: 'combineLatest([x, x.pipe(map((v) => v * 10))]); x.next(2);',
      run: () => {
        const x = new BehaviorSubject(1);
        const got: string[] = [];
        combineLatest([x, x.pipe(map((v) => v * 10))]).subscribe((pair) =>
          got.push(pair.join('+')),
        );
        x.next(2);
        return `emitted: ${got.join(', ')}. 2+10 never existed: a glitch`;
      },
    },
  ];
}
