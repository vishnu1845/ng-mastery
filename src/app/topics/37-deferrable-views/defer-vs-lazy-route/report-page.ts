import { Component } from '@angular/core';
import { slowRoute } from '../_shared/network';

// A SLOW CHUNK: this page arrives 1.2 s after the router asks for it
await slowRoute(1200);

/** A whole page, loaded by a lazy route. */
@Component({
  selector: 'app-report-page',
  template: '<p class="page">Report page: sales are up 12%</p>',
})
export default class ReportPage {}
