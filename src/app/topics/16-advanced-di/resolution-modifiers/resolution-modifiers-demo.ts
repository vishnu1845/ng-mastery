import { Component, signal } from '@angular/core';
import { ChildPlain, ChildWithProviders, ChildWithViewProviders, COLOR } from './modifier-tree';

type Mode = 'providers' | 'viewProviders' | 'nowhere';

/** The page provides COLOR = 'page'; the child declares its own in one of three ways. */
@Component({
  imports: [ChildWithProviders, ChildWithViewProviders, ChildPlain],
  selector: 'app-resolution-modifiers-demo',
  styleUrl: './resolution-modifiers-demo.scss',
  templateUrl: './resolution-modifiers-demo.html',
  providers: [{ provide: COLOR, useValue: 'page' }],
})
export default class ResolutionModifiersDemo {
  protected readonly modes: Mode[] = ['providers', 'viewProviders', 'nowhere'];
  protected readonly mode = signal<Mode>('providers');
}
