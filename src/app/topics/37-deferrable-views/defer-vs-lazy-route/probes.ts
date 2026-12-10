import { Component } from '@angular/core';
import { InvoicePreview } from './invoice-preview';

/** The 400 ms invoice chunk, as a @defer block. */
@Component({
  selector: 'app-invoice-block',
  imports: [InvoicePreview],
  template: `
    @defer (on immediate) {
      <app-invoice-preview />
    } @loading {
      <p data-state="loading">Loading…</p>
    }
  `,
})
export class InvoiceBlock {}
