import { Observable, Subject } from 'rxjs';

const EVERY_MS = 600;

// COLD: the producer lives INSIDE the Observable, so every subscribe() starts a new one
export function counter$(onStart: () => void): Observable<number> {
  return new Observable<number>((subscriber) => {
    onStart();
    let value = 0;
    const id = setInterval(() => subscriber.next(value++), EVERY_MS);
    return () => clearInterval(id);
  });
}

// HOT: ONE producer lives OUTSIDE, and every subscriber listens to the same values
export class Broadcast {
  private readonly live = new Subject<number>();
  readonly live$ = this.live.asObservable();
  private id?: ReturnType<typeof setInterval>;
  private value = 0;

  /** Goes on air once. Values are sent even when nobody is listening. */
  start(onValue: (value: number) => void): void {
    this.id = setInterval(() => {
      onValue(this.value);
      this.live.next(this.value++);
    }, EVERY_MS);
  }

  stop(): void {
    clearInterval(this.id);
  }
}

// HTTP IS COLD: a pretend http.get(), one request per subscribe()
export function fakeGet$(url: string, onRequest: (url: string) => void): Observable<string[]> {
  return new Observable<string[]>((subscriber) => {
    onRequest(url); // what HttpClient does here: send the request
    const id = setTimeout(() => {
      subscriber.next(['Naruto', 'Goku']);
      subscriber.complete();
    }, 300);
    return () => clearTimeout(id);
  });
}
