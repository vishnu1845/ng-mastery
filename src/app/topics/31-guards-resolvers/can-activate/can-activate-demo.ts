import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { AuthState } from '../_shared/auth-state';

/** Pages only some users may open, guarded with canActivate. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser],
  selector: 'app-can-activate-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './can-activate-demo.html',
})
export default class CanActivateDemo {
  protected readonly auth = inject(AuthState);

  constructor() {
    this.auth.logOut();
  }

  protected logOut(): void {
    this.auth.logOut();
  }
}
