/* eslint-disable @angular-eslint/prefer-standalone -- this lesson is about NgModule code */
import { CommonModule } from '@angular/common';
import { Component, Injectable, input, NgModule, Pipe, PipeTransform } from '@angular/core';

// SHARED MODULE: reusable pieces, declared once and exported to whoever imports the module

@Pipe({ name: 'yen', standalone: false })
export class YenPipe implements PipeTransform {
  transform(value: number): string {
    return `¥${value.toLocaleString('en-US')}`;
  }
}

@Component({
  selector: 'app-price-tag',
  standalone: false,
  template: `<span class="tag">{{ dish() }} {{ price() | yen }}</span>`,
})
export class PriceTagComponent {
  readonly dish = input('');
  readonly price = input(0);
}

let counters = 0;

/** The classic trap: a service in a shared module's providers. */
@Injectable()
export class VisitCounter {
  readonly id = ++counters;
}

export function resetCounters(): void {
  counters = 0;
}

@NgModule({
  declarations: [PriceTagComponent, YenPipe],
  imports: [CommonModule],
  exports: [CommonModule, PriceTagComponent, YenPipe],
  providers: [VisitCounter],
})
export class SharedModule {}
