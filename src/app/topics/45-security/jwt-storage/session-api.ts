import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

/** Way 1: the token in localStorage. Easy, and every script on the page can read it. */
export const localToken = {
  save: (token: string) => localStorage.setItem('access_token', token),
  read: () => localStorage.getItem('access_token'),
  clear: () => localStorage.removeItem('access_token'),
};

/**
 * Way 2: the server keeps the session in an httpOnly cookie (src/demo-session.ts). The browser sends it
 * with every request to this site, and no script on the page can read it.
 */
@Injectable({ providedIn: 'root' })
export class SessionApi {
  private readonly http = inject(HttpClient);

  login() {
    return this.http.get<{ user: string }>('/demo-session/login');
  }

  /** Which cookies reached the server. */
  me() {
    return this.http.get<{ cookies: string[] }>('/demo-session/me');
  }

  logout() {
    return this.http.get<{ cleared: string[] }>('/demo-session/clear');
  }
}
