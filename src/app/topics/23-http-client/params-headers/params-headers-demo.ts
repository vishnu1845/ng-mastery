import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';

/** What the mock server's api/echo route saw. */
interface Echo {
  url: string;
  headers: Record<string, string>;
}

/** Each line sends a request to api/echo, which answers with the request it received. */
@Component({
  imports: [CaseList],
  selector: 'app-params-headers-demo',
  styleUrl: './params-headers-demo.scss',
  templateUrl: './params-headers-demo.html',
})
export default class ParamsHeadersDemo {
  private readonly http = inject(HttpClient);

  // QUERY PARAMS
  protected readonly params: Case[] = [
    {
      code: "http.get('api/echo', { params: { q: 'pune', page: 2 } })",
      run: () => this.url(this.http.get<Echo>('api/echo', { params: { q: 'pune', page: 2 } })),
    },
    {
      code: "const params = new HttpParams().set('page', 2).set('limit', 3);",
      run: () => {
        const params = new HttpParams().set('page', 2).set('limit', 3);
        return this.url(this.http.get<Echo>('api/echo', { params }));
      },
    },
    {
      code: "const params = new HttpParams();\nparams.set('page', 2);   // ❌ the result is thrown away",
      run: () => {
        const params = new HttpParams();
        void params.set('page', 2);
        return this.url(this.http.get<Echo>('api/echo', { params }));
      },
    },
    {
      code: "new HttpParams().append('tag', 'rxjs').append('tag', 'http')",
      run: () => {
        const params = new HttpParams().append('tag', 'rxjs').append('tag', 'http');
        return this.url(this.http.get<Echo>('api/echo', { params }));
      },
    },
    {
      code: "{ params: { q: 'rock & roll' } }",
      run: () => this.url(this.http.get<Echo>('api/echo', { params: { q: 'rock & roll' } })),
    },
  ];

  // HEADERS
  protected readonly headers: Case[] = [
    {
      code: "http.get('api/echo', { headers: { Authorization: 'Bearer abc123' } })",
      run: () =>
        this.sentHeaders(
          this.http.get<Echo>('api/echo', { headers: { Authorization: 'Bearer abc123' } }),
        ),
    },
    {
      code: "const headers = new HttpHeaders().set('X-Request-Id', '42');",
      run: () => {
        const headers = new HttpHeaders().set('X-Request-Id', '42');
        return this.sentHeaders(this.http.get<Echo>('api/echo', { headers }));
      },
    },
    {
      code: "const headers = new HttpHeaders();\nheaders.set('X-Request-Id', '42');   // ❌ thrown away",
      run: () => {
        const headers = new HttpHeaders();
        void headers.set('X-Request-Id', '42');
        return this.sentHeaders(this.http.get<Echo>('api/echo', { headers }));
      },
    },
  ];

  private async url(echo$: Observable<Echo>): Promise<string> {
    return `sent: ${(await firstValueFrom(echo$)).url}`;
  }

  private async sentHeaders(echo$: Observable<Echo>): Promise<string> {
    return `headers sent: ${JSON.stringify((await firstValueFrom(echo$)).headers)}`;
  }
}
