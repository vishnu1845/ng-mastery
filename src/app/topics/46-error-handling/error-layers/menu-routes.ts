import { Component, inject } from '@angular/core';
import { RedirectCommand, Router, Routes, withNavigationErrorHandler } from '@angular/router';

@Component({ selector: 'app-home-page', template: '<p>Home</p>' })
export class HomePage {}

@Component({ selector: 'app-menu-page', template: '<p>Menu</p>' })
export class MenuPage {}

@Component({ selector: 'app-oops-page', template: '<p>Oops: the page could not open</p>' })
export class OopsPage {}

/** The menu page needs data first; its resolver fails. */
export const MENU_ROUTES: Routes = [
  { path: '', component: HomePage },
  {
    path: 'menu',
    component: MenuPage,
    resolve: {
      dishes: () => {
        throw new Error('The menu resolver failed');
      },
    },
  },
  { path: 'oops', component: OopsPage },
];

/** LAYER 3, the router: any failed navigation goes to /oops instead of nowhere. */
export const navigationErrors = withNavigationErrorHandler(
  () => new RedirectCommand(inject(Router).parseUrl('/oops')),
);
