import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../_shared/mini-browser';

/** Two outlets side by side: the main page, and a side panel with its own route. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser],
  selector: 'app-named-outlets-demo',
  styleUrl: './named-outlets-demo.scss',
  templateUrl: './named-outlets-demo.html',
})
export default class NamedOutletsDemo {}
