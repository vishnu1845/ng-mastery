import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { afterNextRender, Component, inject, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { absolute, settle } from '../_shared/http-tools';

/** The same file from this origin and from another one; and a server that is not there. */
@Component({
  imports: [CaseList],
  selector: 'app-cors-proxy-demo',
  styleUrl: './cors-proxy-demo.scss',
  templateUrl: './cors-proxy-demo.html',
})
export default class CorsProxyDemo {
  private readonly http = inject(HttpClient);
  protected readonly origin = signal('');
  protected readonly cases = signal<Case[]>([]);

  constructor() {
    // BROWSER ONLY: the origins come from location
    afterNextRender(() => {
      const same = absolute('demo-data/users.json');
      const other = same.replace(location.origin, otherOrigin());
      this.origin.set(location.origin);
      this.cases.set([
        {
          code: `http.get('${same}')   // same origin`,
          run: () => this.summary(same),
        },
        {
          code: `http.get('${other}')   // another origin`,
          run: () => this.summary(other),
        },
        {
          code: "http.get('http://localhost:59321/users')   // no server at all",
          run: () => this.summary('http://localhost:59321/users'),
        },
      ]);
    });
  }

  private async summary(url: string): Promise<string> {
    const result = await settle(this.http.get<unknown[]>(url));
    if (!(result instanceof HttpErrorResponse)) return `200, ${result.length} users`;
    return `status ${result.status}, "${result.message}"`;
  }
}

/** localhost and 127.0.0.1 are different origins; on a real host, use a site with no CORS. */
function otherOrigin(): string {
  const { protocol, hostname, port } = location;
  const suffix = port ? `:${port}` : '';
  if (hostname === 'localhost') return `${protocol}//127.0.0.1${suffix}`;
  if (hostname === '127.0.0.1') return `${protocol}//localhost${suffix}`;
  return 'https://example.com';
}
