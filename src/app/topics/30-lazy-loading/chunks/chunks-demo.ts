import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { ChunkMeter } from '../_shared/chunk-meter';
// ❌ A STATIC IMPORT of a "lazy" page: the build must put it in this demo's chunk
import StaticPage from './static-page';

/** Four lazy routes, and what the build did with each one. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, ChunkMeter],
  selector: 'app-chunks-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './chunks-demo.html',
})
export default class ChunksDemo {
  // the static import is used, so it can't be dropped
  protected readonly staticName = StaticPage.name;
}
