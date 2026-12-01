import { provideLocationMocks } from '@angular/common/testing';
import { Component } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { provideRouter, Router, Routes } from '@angular/router';

/** An empty page for the routes in the router scenarios. */
@Component({ selector: 'app-page', template: '' })
export class Page {}

/**
 * Starts a separate, tiny app with these routes (so this site's own router is untouched),
 * optionally navigates, and always destroys it.
 */
export async function withRouter(routes: Routes, url?: string): Promise<void> {
  const app = await createApplication({
    providers: [provideRouter(routes), provideLocationMocks()],
  });
  try {
    const router = app.injector.get(Router); // the routes are checked here
    if (url) await router.navigateByUrl(url);
  } finally {
    app.destroy();
  }
}
