/* eslint-disable @angular-eslint/prefer-standalone -- this lesson is about NgModule code */
import { Component, inject, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TOAST_CONFIG, ToastModule } from './core.module';
import { SharedModule, VisitCounter } from './shared.module';

// FEATURE MODULE: one feature, its routes, loaded lazily with loadChildren

@Component({
  selector: 'app-order-list',
  standalone: false,
  template: `
    @for (order of orders; track order.dish) {
      <app-price-tag [dish]="order.dish" [price]="order.price" />
    }
    <p class="info">
      visit counter #{{ counter.id }} · toasts at the {{ toast?.position ?? 'nowhere' }}
    </p>
  `,
})
export class OrderListComponent {
  readonly counter = inject(VisitCounter);
  readonly toast = inject(TOAST_CONFIG, { optional: true });
  protected readonly orders = [
    { dish: 'Miso ramen', price: 980 },
    { dish: 'Gyoza', price: 450 },
  ];
}

const routes: Routes = [{ path: '', component: OrderListComponent }];

@NgModule({
  declarations: [OrderListComponent],
  imports: [SharedModule, ToastModule.forChild(), RouterModule.forChild(routes)],
})
export class OrdersModule {}
