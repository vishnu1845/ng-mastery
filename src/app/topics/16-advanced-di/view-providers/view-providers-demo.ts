import { Component, signal } from '@angular/core';
import { CardWithProviders, CardWithViewProviders, TONE, ToneReader } from './cards';

/** The page provides TONE = 'page'. The card provides its own, as providers or viewProviders. */
@Component({
  imports: [CardWithProviders, CardWithViewProviders, ToneReader],
  selector: 'app-view-providers-demo',
  styleUrl: './view-providers-demo.scss',
  templateUrl: './view-providers-demo.html',
  providers: [{ provide: TONE, useValue: 'page' }],
})
export default class ViewProvidersDemo {
  protected readonly useViewProviders = signal(false);
}
