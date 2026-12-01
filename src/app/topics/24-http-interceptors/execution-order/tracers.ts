import {
  HTTP_INTERCEPTORS,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { Observable, of, tap } from 'rxjs';

/** Where every interceptor writes "a →" on the way out and "a ←" on the way back. */
export const TRACE = new InjectionToken<string[]>('TRACE');

/** A functional interceptor that only records when it runs. */
export function tracer(name: string): HttpInterceptorFn {
  return (req, next) => {
    const trace = inject(TRACE);
    trace.push(`${name} →`);
    return next(req).pipe(tap((event) => event instanceof HttpResponse && trace.push(`${name} ←`)));
  };
}

/** Answers by itself: next() is never called, so nothing after it runs. */
export function shortCircuit(name: string): HttpInterceptorFn {
  return () => {
    const trace = inject(TRACE);
    trace.push(`${name} → answers itself`);
    return of(new HttpResponse({ status: 200, body: 'from the interceptor' }));
  };
}

/** The class-based version of tracer('B'), registered with HTTP_INTERCEPTORS. */
@Injectable()
export class ClassTracer implements HttpInterceptor {
  private readonly trace = inject(TRACE);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    this.trace.push('B (class) →');
    return next
      .handle(req)
      .pipe(tap((event) => event instanceof HttpResponse && this.trace.push('B (class) ←')));
  }
}

export const CLASS_TRACER = { provide: HTTP_INTERCEPTORS, useClass: ClassTracer, multi: true };
