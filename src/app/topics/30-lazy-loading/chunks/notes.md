## Definition

At build time, every dynamic **`import('./file')`** is a **split point**: the bundler (esbuild, in Angular's builder) puts that file and whatever **only it** uses into a separate **chunk** file. Code used by **two or more** lazy files goes into a **shared chunk**, downloaded once. Code that the eager part of the app **imports normally** stays in the eager [[bundle|bundle]], even if a [[route|route]] also lazy-loads it.

## Example

```ts
// ✅ only reached through import(): gets its own chunk
{ path: 'separate', loadComponent: () => import('./separate-page') }

// ❌ also imported statically somewhere eager: no real split
import StaticPage from './static-page'; // in an eagerly loaded file
{ path: 'also-static', loadComponent: () => import('./static-page') }

// both pages import price-table.ts: it becomes a shared chunk
{ path: 'shared-a', loadComponent: () => import('./shared-a-page') },
{ path: 'shared-b', loadComponent: () => import('./shared-b-page') },
```

## Key points

- **Measured in the demo** (production build):

  | Route opened  | Files downloaded | What they were                                                          |
  | ------------- | ---------------- | ----------------------------------------------------------------------- |
  | `separate`    | 1 (0.4 kB)       | the page                                                                |
  | `also-static` | 1 (**89 bytes**) | a stub: `export { … as default }` from the demo's chunk, already loaded |
  | `shared-a`    | **2**            | the page (0.5 kB) + `price-table` (210 bytes), a shared chunk           |
  | `shared-b`    | **1**            | only the page: the shared chunk was already there                       |

- **A static import defeats [[lazy-loading|lazy loading]].** The "also-static" page's code was already in the demo's chunk, so the route only fetched an 89-byte re-export. In a real app, one stray `import { BigEditor } from './editor'` in an eager file puts the whole editor in the initial bundle. Check with `ng build --stats-json` and a bundle analyzer, or the build's chunk list.
- **Shared chunks prevent duplicates:** the helper was downloaded once, by whichever page came first.
- **Type-only imports are free:** `import type { User } from './user'` disappears at build time and doesn't pull code in.
- **The build output lists the chunks:** this site has over 600 lazy chunk files and an initial total of about 500 kB. A named chunk (`error-page`) is named after the file a dynamic import points to; unnamed ones hold shared code.
- **Chunk names change when the code changes** (a content hash), so browsers can cache them forever and still get new code after a deploy.

## Say it like this

"Every dynamic import is a split point: the bundler puts that file, and whatever only it uses, into its own chunk. Code two lazy files share goes into a shared chunk, and code that eager files import normally stays in the main bundle. In my demo, a page imported only through import() downloaded its own chunk, but a page also imported statically by the demo downloaded just an 89-byte stub, because its code was already loaded. Two pages sharing a helper: the first downloaded two files, the second only one."
