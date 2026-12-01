import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';

/** Navigating from a page deep in the tree, relative to where that page sits. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser],
  selector: 'app-relative-navigation-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './relative-navigation-demo.html',
})
export default class RelativeNavigationDemo {}
