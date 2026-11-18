import { Component, computed, signal, Type } from '@angular/core';
import { JsonPipe, NgComponentOutlet } from '@angular/common';
import { RunCount } from '@shared/ui/run-count/run-count';
import { RunCounter } from '@shared/utils/run-counter';
import { QuoteWidget, TasksWidget, WeatherWidget } from './widgets';

interface WidgetOption {
  name: string;
  type: Type<unknown>;
  inputs: Record<string, unknown>;
}

/** A dashboard slot: the template renders whichever component the signal holds. */
@Component({
  selector: 'app-ng-component-outlet-demo',
  imports: [NgComponentOutlet, JsonPipe, RunCount],
  providers: [RunCounter],
  styleUrl: './ng-component-outlet-demo.scss',
  templateUrl: './ng-component-outlet-demo.html',
})
export default class NgComponentOutletDemo {
  protected readonly options: WidgetOption[] = [
    { name: 'Weather', type: WeatherWidget, inputs: { city: 'Tokyo', unit: 'C' } },
    { name: 'Quote', type: QuoteWidget, inputs: { author: 'Blackbeard' } },
    { name: 'Tasks', type: TasksWidget, inputs: { done: 3, total: 5 } },
  ];

  protected readonly current = signal(this.options[0]);
  protected readonly dropUnit = signal(false);

  // A new object only when something changes, so the outlet updates the inputs
  protected readonly inputs = computed(() => {
    const { inputs } = this.current();
    if (!this.dropUnit()) return inputs;
    return Object.fromEntries(Object.entries(inputs).filter(([key]) => key !== 'unit'));
  });
}
