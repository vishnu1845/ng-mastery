## Definition

An Angular app without [[ssr|SSR]] has one real page, `index.html`; the router makes every other URL in the browser. When a user opens or refreshes a [[deep-link|deep link]] like `/products/42`, the request goes to the server, which has no such file and answers 404. The fix is an **[[spa|SPA]] fallback** (a rewrite rule): send `index.html` for any URL that is not a real file. Prerendered and SSR apps need less of this: [[prerendering|prerendered]] pages exist as real files, and the Node server renders the rest.

## Example

```nginx
# nginx: a real file if there is one, otherwise the app
location / {
  try_files $uri $uri/ /index.html;
}
```

```json
// firebase.json (Vercel: "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }])
{
  "hosting": {
    "public": "dist/my-app/browser",
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  }
}
```

## Key points

- **Measured in the demo:** this site's real server (prerendered pages plus an Express SSR server).

  | Measured                                   | Development (`ng serve`)              | Production (this site's server)      |
  | ------------------------------------------ | ------------------------------------- | ------------------------------------ |
  | This lesson's URL, fetched directly        | 200, content in the HTML              | 200, content in the HTML             |
  | `…/hosting-spa-fallback/index.html`        | 200, the lesson's page                | 200, the prerendered file            |
  | `/index.csr.html` (the empty client shell) | 200, rendered by the dev server       | 200, no content: the app fills it in |
  | An unknown route                           | 200, the not-found page               | 404, the not-found page              |
  | A missing `.js` file                       | 200, HTML (the dev server's fallback) | 404                                  |

- **Refreshing a deep link is the classic bug:** it works while clicking around (the router never asks the server) and fails on refresh or a shared link.
- **Fallback only for pages, never for files.** A rule that rewrites everything sends `index.html` for a missing [[chunk|chunk]], and the browser fails with "Unexpected token '<'". This happens when an old tab asks for a chunk that a new deploy deleted. Nginx's `try_files` and Firebase's rewrites already serve real files first.
- **Status codes:** with a plain SPA fallback every unknown URL returns 200, which search engines dislike. SSR (like this site) can return a real 404.
- **Prerendered sites** write `route/index.html` for every [[route|route]], so even a plain file server serves deep links. Only routes that were not prerendered need the fallback, to `index.csr.html` with the [[application-builder|application builder]].
- Apache uses `FallbackResource /index.html` in `.htaccess`; Netlify uses `/* /index.html 200` in `_redirects`.
- Never cache `index.html` for long (see [[output-hashing|output hashing]]); everything with a hash in its name can be cached for a year.

## Say it like this

"A client-side Angular app has one real file, index.html, so refreshing a deep link asks the server for a file that does not exist. The fix is a fallback rule that serves index.html for any URL that is not a real file, like try_files in nginx or rewrites on Firebase. The rule must not catch missing JavaScript files. In the demo, this site's server served prerendered pages for deep links, returned a real 404 for an unknown route, and a real 404 for a missing chunk instead of HTML."
