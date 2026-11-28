import { Component, signal } from '@angular/core';
import { Card, Panel, PlainCard, ThemeWidget } from './theme-tree';

/** Three readers at three depths of a real component tree, and one provider to switch off. */
@Component({
  imports: [Panel, Card, PlainCard, ThemeWidget],
  selector: 'app-injector-tree-demo',
  styleUrl: './injector-tree-demo.scss',
  templateUrl: './injector-tree-demo.html',
})
export default class InjectorTreeDemo {
  protected readonly cardProvides = signal(true);
}
