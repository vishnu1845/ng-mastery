import { withInterceptors } from '@angular/common/http';
import { Component } from '@angular/core';
import { demoHttp } from '../_shared/demo-server';
import { loggingInterceptor, RequestLog } from './logging-interceptor';

/** Every request through one logging interceptor: success, slow, error and cancelled. */
@Component({
  selector: 'app-logging-demo',
  styleUrl: './logging-demo.scss',
  templateUrl: './logging-demo.html',
})
export default class LoggingDemo {
  protected readonly log = new RequestLog();
  private readonly http = demoHttp(
    [withInterceptors([loggingInterceptor])],
    [{ provide: RequestLog, useValue: this.log }],
  ).http;

  protected get(url: string): void {
    this.http.get(url).subscribe({ error: () => undefined });
  }

  protected post(): void {
    this.http.post('api/todos', { title: 'Write notes', done: false }).subscribe();
  }

  /** Starts a 1.5 s request and unsubscribes after 300 ms. */
  protected cancel(): void {
    const subscription = this.http.get('api/users?delay=1500').subscribe();
    setTimeout(() => subscription.unsubscribe(), 300);
  }
}
