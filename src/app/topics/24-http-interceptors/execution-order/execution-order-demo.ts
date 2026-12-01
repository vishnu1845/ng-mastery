import {
  HttpFeature,
  HttpFeatureKind,
  withInterceptors,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { Component, Provider } from '@angular/core';
import { firstValueFrom, retry } from 'rxjs';
import { HttpInterceptorFn } from '@angular/common/http';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { demoHttp } from '../_shared/demo-server';
import { CLASS_TRACER, shortCircuit, TRACE, tracer } from './tracers';

const A = tracer('A');
const B = tracer('B');
const C = tracer('C');

// RETRIES TWICE: re-subscribes to what next(req) returned
const retryTwice: HttpInterceptorFn = (req, next) => next(req).pipe(retry(2));

let run = 0;

/** Who runs when: the order on the way out, the order on the way back. */
@Component({
  imports: [CaseList],
  selector: 'app-execution-order-demo',
  styleUrl: './execution-order-demo.scss',
  templateUrl: './execution-order-demo.html',
})
export default class ExecutionOrderDemo {
  protected readonly cases: Case[] = [
    this.trace('withInterceptors([A, B, C])', [withInterceptors([A, B, C])]),
    this.trace('withInterceptors([A, shortCircuit, C])   // B answers by itself', [
      withInterceptors([A, shortCircuit('B'), C]),
    ]),
    this.trace(
      'withInterceptors([A]), withInterceptorsFromDi(), withInterceptors([C])\n// + { provide: HTTP_INTERCEPTORS, useClass: ClassTracer, multi: true }',
      [withInterceptors([A]), withInterceptorsFromDi(), withInterceptors([C])],
      [CLASS_TRACER],
    ),
    this.trace(
      'withInterceptors([A, C]), withInterceptorsFromDi()\n// + the same class interceptor',
      [withInterceptors([A, C]), withInterceptorsFromDi()],
      [CLASS_TRACER],
    ),
    this.retried(),
  ];

  /** withInterceptors([retryTwice, B]) against a server that fails twice: who runs again? */
  private retried(): Case {
    const log: string[] = [];
    const client = demoHttp(
      [withInterceptors([retryTwice, B])],
      [{ provide: TRACE, useValue: log }],
    );
    return {
      code: 'withInterceptors([retryTwice, B])   // the server fails twice, then works',
      run: async () => {
        log.length = 0;
        const before = client.server.hits();
        await firstValueFrom(client.http.get(`api/todos?delay=50&flaky=2&key=order-${++run}`));
        const runs = log.filter((line) => line === 'B →').length;
        return `B's code ran ${runs} time, the server was called ${client.server.hits() - before} times`;
      },
    };
  }

  /** Builds one client in the field initializer (an injection context), sends one GET, prints the trace. */
  private trace(
    code: string,
    features: HttpFeature<HttpFeatureKind>[],
    providers: Provider[] = [],
  ): Case {
    const log: string[] = [];
    const client = demoHttp(features, [{ provide: TRACE, useValue: log }, ...providers]);
    return {
      code,
      run: async () => {
        log.length = 0;
        const before = client.server.hits();
        await firstValueFrom(client.http.get('api/todos?delay=50'));
        const reached = client.server.hits() > before;
        const server = reached ? 'server' : '(no server)';
        const out = log.filter((line) => !line.endsWith('←'));
        const back = log.filter((line) => line.endsWith('←'));
        return [...out, server, ...back].join('  ');
      },
    };
  }
}
