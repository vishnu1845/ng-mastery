## Definition

**Output hashing** adds a short hash of each file's content to its name: `main.js` becomes `main-VVJLYFKC.js`. Same content, same name; one changed byte, a new name. Because a name never points to old content, the server can tell browsers to keep these files for a year, and a new deploy is picked up at once: the HTML page (not hashed, not cached for long) links to the new names. It is set by `outputHashing` in [[angular-json|`angular.json`]]: `all` in production, `none` in development.

## Example

```json
"configurations": {
  "production": { "outputHashing": "all" },
  "development": { "optimization": false, "sourceMap": true }
}
```

```ts
// src/server.ts: hashed files can be cached for a year
app.use(express.static(browserDistFolder, { maxAge: '1y', index: false, redirect: false }));
```

## Key points

- **Measured in the demo:**

  | Measured                                          | Development             | Production                            |
  | ------------------------------------------------- | ----------------------- | ------------------------------------- |
  | `outputHashing` in `angular.json`                 | not set (`none`)        | `all`                                 |
  | Main script and global styles                     | `main.js`, `styles.css` | `main-[hash].js`, `styles-[hash].css` |
  | Lazy chunks                                       | hashed                  | hashed                                |
  | Fonts                                             | `media/geist-….woff2`   | `media/…-[hash].woff2`                |
  | `favicon.svg` (from `public/`)                    | not hashed, `no-cache`  | not hashed, `max-age=31536000` (!)    |
  | Cache-Control of the main script                  | `no-cache`              | `public, max-age=31536000`            |
  | Cache-Control of the HTML page                    | none                    | none (only an ETag)                   |
  | `import()` calls with a hashed chunk name in main | 16                      | 15                                    |

- **Hash in the name, cache forever:** the safe rule is "hashed files: one year; HTML: always check". Never cache `index.html` for long, or users keep old file names after a deploy.
- **The gotcha we measured:** `public/` files (favicon, robots.txt, images you copy) are never hashed, but this site's server sends them with the same one-year header. Change such a file and some browsers keep the old one. Give them versioned names, or serve them with a short cache.
- **Hashes chain:** main imports lazy [[chunk|chunks]] by their hashed names. Change one chunk and its name changes, so main's content and hash change too.
- `outputHashing` values: `none` (the default), `all`, `bundles` (main and lazy scripts only), `media` (fonts and images used in CSS only).
- Even with `none`, lazy chunks get a hash in their name (`chunk-XXXXXXXX.js`): [[esbuild|esbuild]] names shared chunks by content. Only `main`, `styles` and media keep plain names.
- The hash depends on content only, so a build with no changes gives the same names, which keeps users' caches valid across deploys.

## Say it like this

"Output hashing puts a hash of each file's content into its name, like main-VVJLYFKC.js. If the content changes, the name changes, so the server can let browsers cache those files for a year while the HTML, which is never cached for long, points to the new names. Production uses outputHashing all, development none. In the demo, the hashed main script came with a one-year cache header and the page with none. But favicon.svg from the public folder was not hashed and still got the one-year header."
