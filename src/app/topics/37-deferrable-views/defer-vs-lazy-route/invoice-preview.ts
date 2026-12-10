import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS PART ARRIVES 400 MS after the block asks for it
await slowNetwork(400);

@Component({
  selector: 'app-invoice-preview',
  host: { 'data-state': 'content' },
  template: '<p>Invoice preview</p>',
})
export class InvoicePreview {}
