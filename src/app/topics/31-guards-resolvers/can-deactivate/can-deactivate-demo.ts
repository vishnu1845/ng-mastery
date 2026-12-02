import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { ConfirmDialog } from './confirm-dialog';

/** A guard that asks before you leave a page with unsaved changes. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser],
  selector: 'app-can-deactivate-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './can-deactivate-demo.html',
})
export default class CanDeactivateDemo {
  protected readonly dialog = inject(ConfirmDialog);
}
