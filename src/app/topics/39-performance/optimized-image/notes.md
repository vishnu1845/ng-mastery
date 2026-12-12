## Definition

**[[ng-optimized-image|`NgOptimizedImage`]]** is a [[directive|directive]] from `@angular/common` that applies image best practices for you. You write **`ngSrc`** instead of `src`, plus `width` and `height` (or `fill`). It makes images **lazy by default**, gives the **`priority`** image (your LCP image) a high fetch priority and a preload link on the server, and builds a **`srcset`** when you give it an image loader, so phones download small files. Development builds also warn about common mistakes, like a missing size or an LCP image without `priority`.

## Example

```ts
@Component({
  imports: [NgOptimizedImage],
  providers: [provideImgixLoader('https://shop.imgix.net/')],
  template: `
    <img ngSrc="desk.jpg" width="1200" height="600" priority alt="Desk setup" />
    <img ngSrc="lamp.jpg" width="400" height="300" alt="Lamp" />
  `,
})
export class ProductPage {}
```

## Key points

- **Measured in the demo:**

  | What                                                  | Result                                                                                   |
  | ----------------------------------------------------- | ---------------------------------------------------------------------------------------- |
  | `<img ngSrc="…" width="1200" height="600">`           | `loading="lazy"` `fetchpriority="auto"` `decoding="auto"`, no `srcset`                   |
  | The same with `priority`                              | `loading="eager"` `fetchpriority="high"` `decoding="sync"`                               |
  | A custom `IMAGE_LOADER`, `width="600"`                | `srcset="…desk.svg?w=600 1x, …desk.svg?w=1200 2x"`                                       |
  | The loader and `sizes="50vw"`                         | `sizes="auto, 50vw"` · `srcset` with **16 widths**, from 16w to 3840w                    |
  | `fill` inside a `position: relative` box              | `position: absolute`, width and height 100% · `sizes="auto, 100vw"`                      |
  | No `width`, no `height`, no `fill`, development build | throws NG02954: these required attributes are missing: "width", "height"                 |
  | The same, production build                            | throws **TypeError**: Cannot read properties of undefined (reading 'toString')           |
  | The server-rendered `<head>` of this page             | `<link rel="preload" as="image" href="/demo-data/images/desk.svg" fetchpriority="high">` |

- **`width` and `height` are required** (or `fill`): they reserve the space, so the page doesn't jump when the image arrives ([[cls|CLS]]). They set the aspect ratio; CSS still decides the shown size (`width: 100%; height: auto`).
- **`priority`** goes on the one image that is the [[lcp|LCP]] element, usually the hero image above the fold. Not on every image: development builds warn when more than 10 images have it.
- **Lazy by default:** images far below the fold download only when you scroll near them. Watch the thumbnails in the live demo.
- **Loaders** turn `ngSrc` plus a width into a URL for an image CDN that resizes on request. Built-in ones: `provideImgixLoader`, `provideCloudinaryLoader`, `provideImageKitLoader`, `provideCloudflareLoader`, `provideNetlifyLoader`. Without a loader there is no `srcset`, because the same file would be listed for every size.
- **`sizes`** tells the browser how wide the image is shown; with it, the loader creates a responsive `srcset` from the breakpoints, and lazy images get `sizes="auto, …"`.
- **Not supported:** data URLs and blob URLs in `ngSrc`. Use a plain `src` for those.

## Say it like this

"NgOptimizedImage applies image best practices for me. I write ngSrc with a width and height, or fill, so the space is reserved and nothing jumps. Images are lazy by default, and the hero image gets priority, which made it eager with fetchpriority high, and the server added a preload link. With a loader it built a srcset of one and two times the width, or sixteen widths with sizes. Leaving out the size threw NG02954 in development and a plain TypeError in production."
