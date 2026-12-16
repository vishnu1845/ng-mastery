import type * as TestbedLab from '../_lab/testbed-lab';
import type * as VitestLab from '../_lab/vitest-lab';

// SECTION LOADING THE TESTING LAB
// TestBed and Vitest live in their own bundle (scripts/build-testing-lab.mjs), not in the app.
// Its files have hashed names; manifest.json says which is current.

const BASE = '/testing-lab/';
let manifest: Promise<Record<string, string>> | undefined;

async function load<T>(name: string): Promise<T> {
  manifest ??= fetch(`${BASE}manifest.json`, { cache: 'no-store' }).then((response) =>
    response.json(),
  );
  const url = new URL(`${BASE}${(await manifest)[name]}`, location.href).href;
  return import(/* @vite-ignore */ url);
}

/** Vitest's `expect` and `vi`. */
export const loadVitest = () => load<typeof VitestLab>('vitest-lab');

/** The real TestBed with the lesson components, compiled like `ng test` compiles them. */
export const loadTestbedLab = () => load<typeof TestbedLab>('testbed-lab');

/** Topic 44's lab: components, services, HTTP, router and harness tests. */
export const loadAdvancedLab = () =>
  load<typeof import('../../44-testing-advanced/_lab/advanced-lab')>('advanced-lab');

/** Topic 50's micro-frontend: a remote built on its own, with its own Angular. */
export const loadRemoteMenu = () =>
  load<typeof import('../../50-architecture/_lab/remote-menu')>('remote-menu');
