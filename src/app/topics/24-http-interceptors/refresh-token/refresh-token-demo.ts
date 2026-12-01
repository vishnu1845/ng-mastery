import { Component } from '@angular/core';
import { RefreshPanel } from './refresh-panel';

/** Three requests with an expired token: one shared refresh vs one refresh each. */
@Component({
  imports: [RefreshPanel],
  selector: 'app-refresh-token-demo',
  styleUrl: './refresh-token-demo.scss',
  templateUrl: './refresh-token-demo.html',
})
export default class RefreshTokenDemo {}
