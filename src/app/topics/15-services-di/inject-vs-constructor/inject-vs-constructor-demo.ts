import { Component, inject } from '@angular/core';
import { GreetingConstructor, GreetingFunction, GreetingInject } from './greeting-cards';
import { GreetingStore } from './greeting-store';

/** Three components, three injection styles, one shared GreetingStore. */
@Component({
  selector: 'app-inject-vs-constructor-demo',
  imports: [GreetingInject, GreetingConstructor, GreetingFunction],
  styleUrl: './inject-vs-constructor-demo.scss',
  templateUrl: './inject-vs-constructor-demo.html',
})
export default class InjectVsConstructorDemo {
  protected readonly store = inject(GreetingStore);
}
