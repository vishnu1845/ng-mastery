import { Component } from '@angular/core';

/** User dashboard */
@Component({
  selector: 'app-user-dashboard',
  template: `
    <h4 class="page-name">User dashboard</h4>
    <p class="muted">The admin route did not match, so the router tried the next one.</p>
  `,
})
export default class UserDashboard {}
