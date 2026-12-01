import { Component } from '@angular/core';

// TINY PAGES for the sandbox apps

@Component({ selector: 'app-home', template: '<p>Home page</p>' })
export class HomePage {}

@Component({ selector: 'app-shop', template: '<p>Shop page</p>' })
export class ShopPage {}

@Component({ selector: 'app-not-found', template: '<p>Page not found</p>' })
export class NotFoundPage {}
