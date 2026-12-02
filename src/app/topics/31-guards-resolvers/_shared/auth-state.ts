import { Service, signal } from '@angular/core';

export interface DemoUser {
  name: string;
  role: 'user' | 'admin';
}

/** Who is "logged in" in this topic's demos. Nothing real: a signal you can flip. */
@Service()
export class AuthState {
  readonly user = signal<DemoUser | null>(null);

  logIn(role: DemoUser['role']): void {
    this.user.set({ name: role === 'admin' ? 'Itachi' : 'Sakura', role });
  }

  logOut(): void {
    this.user.set(null);
  }
}
