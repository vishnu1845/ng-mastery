import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { GuardLog } from '../_shared/guard-log';
import { AdminLocks } from './admin-guards';

/** canActivate on the parent runs once; canActivateChild runs for every child. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser],
  selector: 'app-can-activate-child-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './can-activate-child-demo.html',
})
export default class CanActivateChildDemo {
  protected readonly log = inject(GuardLog);
  protected readonly locks = inject(AdminLocks);

  constructor() {
    this.log.reset();
    this.locks.settingsLocked.set(false);
  }
}
