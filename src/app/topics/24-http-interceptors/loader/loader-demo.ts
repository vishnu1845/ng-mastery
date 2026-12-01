import { Component } from '@angular/core';
import { LoaderPanel } from './loader-panel';

/** The same three requests: a counting loader vs a true/false flag. */
@Component({
  imports: [LoaderPanel],
  selector: 'app-loader-demo',
  styleUrl: './loader-demo.scss',
  templateUrl: './loader-demo.html',
})
export default class LoaderDemo {}
