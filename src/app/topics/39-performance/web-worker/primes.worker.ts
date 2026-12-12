// THE WORKER: its own thread, its own global scope (no DOM). It only talks through messages.
import { countPrimes, WorkerReply, WorkerRequest } from './primes';

function reply(message: WorkerReply): void {
  postMessage(message);
}

addEventListener('message', (event) => {
  const request = (event as MessageEvent<WorkerRequest>).data;
  switch (request.kind) {
    case 'count':
      reply({ kind: 'count', count: countPrimes(request.limit) });
      break;
    case 'info':
      reply({
        kind: 'info',
        document: typeof document,
        window: typeof window,
        scope: self.constructor.name,
      });
      break;
    case 'edit':
      request.order.qty = 99; // changes the worker's own copy only
      reply({ kind: 'edit', order: request.order });
      break;
    case 'buffer':
      reply({ kind: 'buffer', bytes: request.buffer.byteLength });
      break;
  }
});
