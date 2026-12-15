import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { labCase } from '../_shared/lab-case';
import { Order, OrderCard } from './order-card';

/** Testing a component: inputs in, outputs out, the DOM in between. */
@Component({
  imports: [CaseList, JsonPipe, OrderCard],
  selector: 'app-component-test-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './component-test-demo.html',
})
export default class ComponentTestDemo {
  protected readonly item = { name: 'Ramen', price: 980 };
  protected readonly quantity = signal(1);
  protected readonly orders = signal<Order[]>([]);

  protected readonly cases = [
    labCase(
      'createComponent(OrderCard) without the required item input, then whenStable()',
      (lab) => lab.componentCases.missingInput(),
    ),
    labCase("setInput('item', Ramen) · setInput('quantity', 2) · whenStable()", (lab) =>
      lab.componentCases.inputs(),
    ),
    labCase("setInput('price', 980): an input the component does not have", (lab) =>
      lab.componentCases.unknownInput(),
    ),
    labCase('componentInstance.ordered.subscribe(…), then two clicks', (lab) =>
      lab.componentCases.output(),
    ),
    labCase('A host component: [item], [quantity]="3", (ordered)', (lab) =>
      lab.componentCases.host(),
    ),
  ];
}
