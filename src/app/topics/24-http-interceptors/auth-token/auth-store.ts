import { Injectable, signal } from '@angular/core';

/** Holds the access token after login. Real apps often keep it in memory like this. */
@Injectable()
export class AuthStore {
  readonly token = signal<string | null>(null);
  readonly refreshToken = signal<string | null>(null);
}
