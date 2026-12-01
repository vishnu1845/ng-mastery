import {
  HTTP_INTERCEPTORS,
  HttpFeature,
  HttpFeatureKind,
  HttpInterceptorFn,
  withInterceptors,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { Component, Provider } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { demoHttp, outcome } from '../_shared/demo-server';
import { ClassAuthInterceptor } from './class-auth-interceptor';

// THE FUNCTIONAL VERSION of the same interceptor
const functionalAuth: HttpInterceptorFn = (req, next) =>
  next(req.clone({ setHeaders: { Authorization: 'Bearer from-a-function' } }));

const CLASS_PROVIDER = { provide: HTTP_INTERCEPTORS, useClass: ClassAuthInterceptor, multi: true };

/** The same interceptor as a class and as a function, and the one line that class needs. */
@Component({
  imports: [CaseList],
  selector: 'app-class-interceptors-demo',
  styleUrl: './class-interceptors-demo.scss',
  templateUrl: './class-interceptors-demo.html',
})
export default class ClassInterceptorsDemo {
  protected readonly cases: Case[] = [
    this.check(
      'provideHttpClient(withInterceptorsFromDi())\n{ provide: HTTP_INTERCEPTORS, useClass: ClassAuthInterceptor, multi: true }',
      [withInterceptorsFromDi()],
      [CLASS_PROVIDER],
    ),
    this.check(
      'provideHttpClient()   // ❌ no withInterceptorsFromDi()\n{ provide: HTTP_INTERCEPTORS, useClass: ClassAuthInterceptor, multi: true }',
      [],
      [CLASS_PROVIDER],
    ),
    this.check('provideHttpClient(withInterceptors([functionalAuth]))', [
      withInterceptors([functionalAuth]),
    ]),
  ];

  /** Sends one request to a URL that echoes its headers: did the interceptor run? */
  private check(
    code: string,
    features: HttpFeature<HttpFeatureKind>[],
    providers: Provider[] = [],
  ): Case {
    const { http } = demoHttp(features, providers);
    return {
      code,
      run: async () => {
        const result = await outcome(http.get('https://example.com/echo'));
        const auth = /"Authorization":"([^"]+)"/.exec(result)?.[1];
        return auth
          ? `Authorization: ${auth}`
          : 'no Authorization header: the interceptor never ran';
      },
    };
  }
}
