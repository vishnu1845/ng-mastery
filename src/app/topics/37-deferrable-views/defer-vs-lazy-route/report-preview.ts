import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// A SLOW CHUNK: this part arrives 1.2 s after the block asks for it
await slowNetwork(1200);

/** A part of a page, loaded by @defer. */
@Component({
  selector: 'app-report-preview',
  host: { 'data-state': 'content' },
  template: '<p class="state">Report preview: sales are up 12%</p>',
})
export class ReportPreview {}
