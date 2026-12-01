import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { ChunkMeter } from '../_shared/chunk-meter';

/** An eager page and a lazy page, and the JavaScript each one costs. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, ChunkMeter],
  selector: 'app-why-lazy-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './why-lazy-demo.html',
})
export default class WhyLazyDemo {}
