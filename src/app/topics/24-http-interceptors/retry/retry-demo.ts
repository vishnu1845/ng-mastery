import { withInterceptors } from '@angular/common/http';
import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { demoHttp, outcome } from '../_shared/demo-server';
import { retryInterceptor } from './retry-interceptor';

let run = 0;

/** One retry interceptor: which requests does it retry, and how many times did the server see them? */
@Component({
  imports: [CaseList],
  selector: 'app-retry-demo',
  styleUrl: './retry-demo.scss',
  templateUrl: './retry-demo.html',
})
export default class RetryDemo {
  private readonly client = demoHttp([withInterceptors([retryInterceptor])]);
  private readonly http = this.client.http;

  protected readonly cases: Case[] = [
    {
      code: "http.get('api/users?flaky=2')   // fails twice with 503, then works",
      run: () => this.count((key) => this.http.get<unknown[]>(`api/users?flaky=2&key=${key}`)),
    },
    {
      code: "http.get('api/users?flaky=5')   // the server stays down",
      run: () => this.count((key) => this.http.get<unknown[]>(`api/users?flaky=5&key=${key}`)),
    },
    {
      code: "http.post('api/todos?flaky=1', todo)   // a POST fails once",
      run: () =>
        this.count((key) => this.http.post(`api/todos?flaky=1&key=${key}`, { title: 'Pay' })),
    },
    {
      code: "http.get('api/users/99')   // 404: retrying won't help",
      run: () => this.count(() => this.http.get('api/users/99')),
    },
  ];

  /** Runs one request and reports how it ended and how many times it reached the server. */
  private async count(request: (key: string) => Observable<unknown>): Promise<string> {
    const before = this.client.server.hits();
    const result = await outcome(request(`run-${++run}`));
    const hits = this.client.server.hits() - before;
    const short = result.startsWith('200') ? '200 OK' : result;
    return `${short}, the server saw it ${hits} time${hits === 1 ? '' : 's'}`;
  }
}
