import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { PageLog } from '../../28-routing-basics/_shared/page-log';

/** Move between users without leaving the page, and see which values keep up. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser],
  selector: 'app-snapshot-vs-observable-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './snapshot-vs-observable-demo.html',
})
export default class SnapshotVsObservableDemo {
  protected readonly ids = [1, 2, 3];

  constructor() {
    inject(PageLog).reset();
  }
}
