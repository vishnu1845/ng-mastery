import { Observable } from 'rxjs';

/**
 * An order's status as a stream: one value now, two more later, then complete.
 * With `fails`, the delivery fails instead and the stream ends with an error.
 * `log` lets the demo see what the producer does, even when the observer doesn't.
 */
export function orderStatus$(fails: boolean, log: (text: string) => void): Observable<string> {
  return new Observable<string>((subscriber) => {
    // THE PRODUCER: runs once per subscribe() call, never before
    log('producer starts');
    subscriber.next('Placed'); // synchronous: arrives during subscribe()

    const packed = setTimeout(() => subscriber.next('Packed'), 600);
    const shipped = setTimeout(() => {
      if (fails) {
        subscriber.error(new Error('Delivery failed'));
      } else {
        subscriber.next('Shipped');
        subscriber.complete();
      }
      log('producer calls next("Late"), after the end');
      subscriber.next('Late'); // ignored: the stream already ended
    }, 1200);

    // TEARDOWN: runs on complete, on error, or on unsubscribe()
    return () => {
      clearTimeout(packed);
      clearTimeout(shipped);
      log('teardown: timers cleared');
    };
  });
}
