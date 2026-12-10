import { Component } from '@angular/core';
import { slowRoute } from '../_shared/network';

// THIS PAGE ARRIVES 400 MS after the router asks for it
await slowRoute(400);

@Component({ selector: 'app-stats-page', template: '<p>Stats page</p>' })
export class StatsPage {}
