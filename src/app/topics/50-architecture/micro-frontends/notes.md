## Definition

**Micro-frontends** split one big web app into several smaller apps that different teams build, test and deploy on their own. A **host** (or shell) app loads each **remote** at run time, usually only when the user needs it, and shows it in a part of the page. The remote is downloaded as a built JavaScript [[bundle|bundle]] (with `import(url)`), so the host never compiles its code. **Module Federation** (webpack and Rspack) and **Native Federation** (for [[esbuild|esbuild]]-based Angular builds, using import maps) add the important part: **shared dependencies**, so host and remotes load one copy of Angular instead of one each. Teams talk through a small contract: [[route|routes]], a [[custom-element|custom element]] with attributes and [[dom|DOM]] events, or a shared [[library|library]].

## Example

```ts
// the host: download the remote only when needed, then use its custom element
async load(): Promise<void> {
  const remote = await import(/* @vite-ignore */ 'https://menu.example.com/remote-menu.js');
  await remote.defineMenu(); // registers <ichiraku-menu>
}
```

```html
<!-- data in as an attribute, results back as a DOM event -->
<ichiraku-menu [attr.guest]="guest()" (ordered)="onOrder($event)" />
```

```ts
// the remote (another repo, another build): its own Angular app, as a custom element
export function defineMenu(): Promise<void> {
  return createApplication().then((app) => {
    customElements.define(
      'ichiraku-menu',
      createCustomElement(RemoteMenu, { injector: app.injector }),
    );
  });
}
```

## Key points

- **Measured in the demo** (the remote is built by its own script, [[minification|minified]], for production):

  | Measured                                                                   | Result                                                                           |
  | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
  | Loading the remote: `import(manifest["remote-menu"])`, then `defineMenu()` | 1 file, about 122 kB of JavaScript (its own Angular) · `<ichiraku-menu>` defined |
  | Host and remote: `VERSION`, `ApplicationRef`, the platform                 | both 22.3.3 · the same `ApplicationRef` class: false · the same platform: false  |
  | `isDevMode()` in the host and in the remote                                | dev build: host true, remote false · production: both false                      |
  | Data in: `guest="Goku"`, then `setAttribute("guest", "Sasuke")`            | "Welcome, Goku!" · then "Welcome, Sasuke!"                                       |
  | Data out: click Gyoza; listeners on the element and on `document`          | element: `[Gyoza]` · document: `[]` (Angular elements' events don't bubble)      |
  | Two `<ichiraku-menu>` elements on one page                                 | 2 orders in the first · 0 in the second (each element is its own component)      |

- **Two builds, two Angulars.** Without shared dependencies, the remote brings its own copy of Angular: same version number, but different classes, a separate platform and a separate [[injector|injector]] tree. The host's [[service|services]] (and its [[injection-token|`InjectionToken`]]s) are invisible to it. Sharing through Module or Native Federation fixes the download size and the duplicate runtime, but then every team must agree on the Angular version.
- **Builds can differ:** the remote here is a production build even on the site's dev server, as `isDevMode()` showed. Each team owns its own pipeline.
- **Keep the contract small:** attributes or properties in, events out. Events from `createCustomElement()` are `new CustomEvent(name, { detail })` without `bubbles`, so listen on the element itself.
- **When it's worth it:** many teams on one product, with separate release cycles. The costs are real: more bundles to download, version alignment, shared styles and design rules, and harder end-to-end testing. For one team, [[lazy-loading|lazy-loaded]] feature folders (or a [[monorepo|monorepo]] with libraries) give most of the benefit.
- **Interview angle:** Module Federation exposes modules from a `remoteEntry.js` and shares [[singleton|singletons]] like `@angular/core`; Native Federation does the same with standard import maps and works with the esbuild `application` builder.

## Say it like this

**Q: What are micro-frontends?**

"Micro-frontends split one large app into smaller apps that different teams build and deploy on their own. A host app loads each remote's bundle at runtime, often through Module or Native Federation, which shares dependencies like Angular. They add complexity, so I only use them when team independence really matters."
