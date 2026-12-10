import { Component } from '@angular/core';

declare const ngHmrMode: boolean | undefined;

// A CHUNK THAT FAILS TO LOAD, like a deploy that removed the old file. With HMR (ng serve)
// @defer dependencies are loaded eagerly, so the failure is skipped there.
if (typeof ngHmrMode === 'undefined' || !ngHmrMode) {
  throw new Error('Failed to fetch dynamically imported module');
}

@Component({ selector: 'app-sales-chart', template: '<p>Sales chart</p>' })
export class SalesChart {}
