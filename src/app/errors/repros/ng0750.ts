import { Component, createComponent, ErrorHandler, Type } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { SalesChart } from './ng0750-chart';
import { ReproPair } from './repro';

@Component({
  selector: 'app-sales-dashboard',
  imports: [SalesChart],
  template: `
    @defer (on immediate) {
      <app-sales-chart />
    }
  `,
})
class SalesDashboard {}

@Component({
  selector: 'app-safe-sales-dashboard',
  imports: [SalesChart],
  template: `
    @defer (on immediate) {
      <app-sales-chart />
    } @error {
      <p>Couldn't load the chart.</p>
    }
  `,
})
class SafeSalesDashboard {}

/**
 * Shows the block in a small app of its own until the chunk has settled. NG0750 goes to the
 * ErrorHandler (it is printed, not thrown), so this app's ErrorHandler keeps it and throws it here.
 */
async function show(type: Type<unknown>): Promise<void> {
  let reported: unknown;
  const appRef = await createApplication({
    providers: [
      { provide: ErrorHandler, useValue: { handleError: (e: unknown) => (reported = e) } },
    ],
  });
  try {
    const ref = createComponent(type, {
      environmentInjector: appRef.injector,
      hostElement: document.createElement('div'),
    });
    appRef.attachView(ref.hostView);
    await appRef.whenStable(); // waits for the chunk download
  } finally {
    appRef.destroy();
  }
  if (reported instanceof Error) {
    // The development message goes on with the compiler-generated loader and the network error
    throw new Error(reported.message.split('\n')[0]);
  }
}

export default [
  {
    // BROKEN: the chunk fails and there is no @error block
    broken: () => show(SalesDashboard),
    // FIXED: the @error block takes over
    fixed: () => show(SafeSalesDashboard),
  },
] satisfies ReproPair[];
