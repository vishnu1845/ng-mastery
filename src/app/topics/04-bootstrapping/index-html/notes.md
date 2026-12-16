## Definition

`index.html` is the **single HTML page** of our [[spa|SPA]]. It holds the `<app-root>` tag, which is where Angular **renders the root [[component|component]]**.

## Example

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>MyApp</title>
    <base href="/" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" type="image/x-icon" href="favicon.ico" />
  </head>
  <body>
    <app-root>Loading…</app-root>
    <!-- shown until Angular renders -->
  </body>
</html>
```

## Key points

- **No `<script>` tags** in the source; the CLI **injects** the bundled JS & CSS at build time.
- `<app-root>` must match the root component's `selector: 'app-root'`.
- `<base href="/">` tells the router the base URL of the app.
- Anything inside `<app-root>` (like a loader) shows until Angular takes over.
- Once the app is running, Angular adds an `ng-version` attribute to `<app-root>`. Open DevTools on any Angular site to see its version.

## Say it like this

**Q: What is the role of index.html in an Angular app?**

"Angular is a single-page app, so index.html is the only HTML page. It mainly holds the app-root tag, which matches the root component's selector, and Angular renders the whole app there. I don't add script tags myself; the CLI injects the bundles at build time. I can put a loading message inside app-root."
