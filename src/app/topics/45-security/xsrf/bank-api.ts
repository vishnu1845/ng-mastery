import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

/** A tiny bank API on this site's own server (src/demo-session.ts). */
@Injectable({ providedIn: 'root' })
export class BankApi {
  private readonly http = inject(HttpClient);

  /** The server sets an XSRF-TOKEN cookie that this page's scripts can read. */
  getToken() {
    return this.http.get<{ issued: boolean }>('/demo-session/xsrf');
  }

  /** A request that changes data. HttpClient copies the cookie into the X-XSRF-TOKEN header. */
  transfer() {
    return this.http.post<{ done: string }>('/demo-session/transfer', { to: 'Zoro', coins: 500 });
  }
}
