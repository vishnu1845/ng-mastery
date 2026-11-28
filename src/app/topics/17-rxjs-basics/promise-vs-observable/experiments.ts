import { Observable, of } from 'rxjs';

export interface Outcome {
  promise: string;
  observable: string;
}

export interface Experiment {
  title: string;
  run: () => Promise<Outcome>;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const times = (count: number) => `${count} time${count === 1 ? '' : 's'}`;

// 1. EAGER VS LAZY: create it, don't use it
async function eagerOrLazy(): Promise<Outcome> {
  let executorRuns = 0;
  let producerRuns = 0;
  void new Promise<number>((resolve) => {
    executorRuns++;
    resolve(1);
  });
  void new Observable<number>((subscriber) => {
    producerRuns++;
    subscriber.next(1);
  });
  return {
    promise: `executor ran ${times(executorRuns)}`,
    observable: `producer ran ${times(producerRuns)}`,
  };
}

// 2. ONE VALUE VS MANY: send three values
async function oneOrMany(): Promise<Outcome> {
  const fromPromise: string[] = [];
  const fromObservable: string[] = [];
  await new Promise<string>((resolve) => {
    resolve('a');
    resolve('b'); // ignored: a Promise settles once
    resolve('c');
  }).then((value) => fromPromise.push(value));
  new Observable<string>((subscriber) => {
    subscriber.next('a');
    subscriber.next('b');
    subscriber.next('c');
  }).subscribe((value) => fromObservable.push(value));
  return {
    promise: `got ${fromPromise.join(', ')}`,
    observable: `got ${fromObservable.join(', ')}`,
  };
}

// 3. SHARED VS PER SUBSCRIBER: two consumers
async function twoConsumers(): Promise<Outcome> {
  let executorRuns = 0;
  let producerRuns = 0;
  const promise = new Promise<number>((resolve) => {
    executorRuns++;
    resolve(Math.random());
  });
  const [first, second] = await Promise.all([promise.then((v) => v), promise.then((v) => v)]);

  const random$ = new Observable<number>((subscriber) => {
    producerRuns++;
    subscriber.next(Math.random());
  });
  const values: number[] = [];
  random$.subscribe((v) => values.push(v));
  random$.subscribe((v) => values.push(v));

  return {
    promise: `executor ran ${times(executorRuns)}, same value: ${first === second}`,
    observable: `producer ran ${times(producerRuns)}, same value: ${values[0] === values[1]}`,
  };
}

// 4. CANCEL: a 1000 ms request, cancelled after 300 ms
async function cancel(): Promise<Outcome> {
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);

  let promiseResult = '';
  let wanted = true;
  const request = new Promise<string>((resolve) => setTimeout(() => resolve('data'), 1000));
  request.then(() => (promiseResult = `request still finished at ${elapsed()} ms`));
  setTimeout(() => (wanted = false), 300); // all we can do: ignore the result later

  let observableResult = 'no value arrived';
  const request$ = new Observable<string>((subscriber) => {
    const id = setTimeout(() => subscriber.next('data'), 1000);
    return () => {
      clearTimeout(id);
      observableResult = `teardown at ${elapsed()} ms: request cancelled`;
    };
  });
  const subscription = request$.subscribe(() => (observableResult = 'value arrived'));
  setTimeout(() => subscription.unsubscribe(), 300);

  await wait(1100);
  return {
    promise: `${promiseResult}${wanted ? '' : ' (nobody wanted it)'}`,
    observable: observableResult,
  };
}

// 5. ALWAYS ASYNC VS CAN BE SYNC
async function syncOrAsync(): Promise<Outcome> {
  const promiseOrder: string[] = ['before'];
  void Promise.resolve(1).then(() => promiseOrder.push('then'));
  promiseOrder.push('after');

  const observableOrder: string[] = ['before'];
  of(1).subscribe(() => observableOrder.push('next'));
  observableOrder.push('after');

  await wait(0);
  return { promise: promiseOrder.join(' → '), observable: observableOrder.join(' → ') };
}

export const EXPERIMENTS: Experiment[] = [
  { title: 'Create it, never use it', run: eagerOrLazy },
  { title: 'Send three values', run: oneOrMany },
  { title: 'Two consumers', run: twoConsumers },
  { title: 'Cancel a 1000 ms request after 300 ms', run: cancel },
  { title: 'Sync or async?', run: syncOrAsync },
];
