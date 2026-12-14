## Definition

**Runtime config** is configuration the app downloads when it starts, from a file the server hosts (like `/config.json`), instead of values baked into the build. One build can then go to staging and production, each server with its own file. The usual way is **`provideAppInitializer()`**: Angular waits for the promise it returns before it renders anything, so every [[component|component]] can read the config from the first frame. If the promise rejects, the app does not start.

## Example

```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [provideAppInitializer(() => inject(AppConfigStore).load())],
};

// app-config.ts
async load(): Promise<void> {
  const response = await fetch('/config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Config failed: ${response.status}`);
  this.value.set(await response.json());
}
```

## Key points

- **Measured in the demo:** a real config file on this server, and small apps started with an initializer.

  | Measured                                    | Development                                                                     | Production                            |
  | ------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------- |
  | The config file                             | 200, `Cache-Control: no-cache`                                                  | 200, `public, max-age=31536000` (!)   |
  | Its values in the downloaded JavaScript     | no                                                                              | no                                    |
  | Initializer that waits 300 ms, then loads   | the app starts after 300 ms or more, the first screen already shows the API URL | the same                              |
  | Initializer whose config URL does not exist | the app never starts: the dev server sent HTML, so `JSON.parse` failed          | the app never starts: `404 Not Found` |

- **Build-time vs runtime:** environment files need a new build for every change; runtime config needs only a new file on the server. Use runtime config for URLs and feature flags that differ per server.
- **The gotcha we measured:** this site's server caches every static file for a year, and the config file is a static file. A browser could keep an old config. Fetch it with `cache: 'no-store'` and serve it with a short cache header.
- **Initializers block the first render.** Keep them fast; a slow config file makes a blank page. A failing initializer leaves the page empty and logs the error to the console.
- **Missing files on a dev server or an [[spa|SPA]] host** often come back as `index.html` with status 200. Check `response.ok` and the content type before `response.json()`.
- `provideAppInitializer()` replaced the `APP_INITIALIZER` token (deprecated since Angular 19). Initializers run in an [[injection-context|injection context]], so `inject()` works inside.
- Runtime config is still public: anyone can open `/config.json`. No secrets.

## Say it like this

"Runtime config means the app downloads its settings from the server when it starts, so one build fits every environment. I load it in provideAppInitializer, because Angular waits for that promise before the first render, and if it fails the app does not start. In the demo, an initializer that waited 300 milliseconds delayed the start, and the first screen already showed the API URL. The config values were not in the bundle, but the server cached the file for a year."
