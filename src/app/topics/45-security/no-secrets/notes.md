## Definition

Everything in an Angular app is sent to the browser: [[component|components]], [[service|services]], **environment files**, constants. The build only minifies it; anyone can read it in DevTools. So frontend code can hold **public** values (an API base URL, a public analytics id, a browser key restricted to your domain) but **never secrets**: paid API keys, database passwords, signing keys. When the app needs a secret, it calls **your own server**, and the server calls the other service with the key it keeps in its own environment variables.

## Example

```ts
// DON'T: this ends up in a .js file every visitor downloads
export const MAPS_CONFIG = { apiKey: 'demo-maps-key-…' };

// DO: the browser calls your server, the server holds the key (process.env on the server)
@Injectable({ providedIn: 'root' })
export class ForecastApi {
  private readonly http = inject(HttpClient);
  today() {
    return this.http.get<Forecast>('/demo-session/forecast');
  }
}
```

## Key points

- **Measured in the demo** (this page's own JavaScript, downloaded again and searched):

  | Measured                                                | Result                                                                       |
  | ------------------------------------------------------- | ---------------------------------------------------------------------------- |
  | Search every loaded `.js` file for `MAPS_CONFIG.apiKey` | found in 1 file                                                              |
  | The text around it                                      | `apiKey:"demo-maps-key-…"`: minified, still readable                         |
  | That file's `.js.map`                                   | development: 200, the original TypeScript · production: 404 (no source maps) |
  | Ask the server: `GET /demo-session/forecast`            | `Konoha: Sunny, 24 °C`, the server used a 24-character key                   |
  | Search every loaded `.js` file for the server's key     | found in 0 files                                                             |

- **`environment.ts` is not a secret store.** File replacement picks a file at build time; its values are bundled like any code.
- **Turning off [[source-map|source maps]] or minifying does not help.** Strings stay strings; the demo found the key in the [[minification|minified]] file.
- **Public keys:** some services give browser keys (maps, analytics, Firebase config). Restrict them in the provider's console (allowed domains, quotas). They are meant to be public.
- **Leaked a key?** Rotate it at the provider. Deleting it from the code does not help: it is in the git history and in old [[bundle|bundles]].
- Keep `.env` files out of git, and use your CI's secret store for deploy keys ([[ci-cd|CI/CD]]).

## Say it like this

"Everything in an Angular app is sent to the browser, environment files included, so frontend code can only hold public values. A secret key must stay on a server: the app calls my own backend, and the backend calls the paid API with the key from its environment. In the demo, searching the JavaScript this page downloaded found the maps key in one file, still readable after minification. The forecast came from this site's server, which used a 24-character key, and that key was in zero of the downloaded files."
