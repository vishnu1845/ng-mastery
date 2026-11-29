## Definition

[[http-client|`HttpClient`]] can report **progress** while data moves. Set **`reportDownloadProgress: true`** or **`reportUploadProgress: true`** with **`observe: 'events'`**, and you get `DownloadProgress` or `UploadProgress` events with `loaded` and `total` bytes. **Download progress works with the default fetch backend; upload progress needs `withXhr()`**, because fetch cannot report it.

## Example

```ts
// app.config.ts: only for apps that show upload progress
provideHttpClient(withXhr());

// the upload
this.http
  .post('api/upload', file, { reportUploadProgress: true, observe: 'events' })
  .subscribe((event) => {
    if (event.type === HttpEventType.UploadProgress && event.total) {
      this.percent.set(Math.round((event.loaded / event.total) * 100));
    }
    if (event.type === HttpEventType.Response) {
      this.done.set(true);
    }
  });
```

## Key points

- **Measured in the demo:**

  | Request                                     | Backend     | Result                                                 |
  | ------------------------------------------- | ----------- | ------------------------------------------------------ |
  | GET a 633 KB file, `reportDownloadProgress` | fetch       | ✓ `DownloadProgress` events, 633,215 of 633,215 bytes  |
  | POST 2 MB, `reportUploadProgress`           | fetch       | ❌ **NG02824**: fetch does not support upload progress |
  | POST 2 MB, `reportUploadProgress`           | `withXhr()` | ✓ `UploadProgress` 100%, then the server's answer      |
  | the mock upload (progress over 1.5 s)       | `withXhr()` | 10 `UploadProgress` events, 0 → 100%, then **201**     |

- **On a fast connection you see few events.** Locally the 633 KB file came in 1 to 3 chunks, and the 2 MB upload sent 1 progress event. On a real network you get many.
- **`reportProgress` is deprecated** since Angular 22.0. It turned on both kinds; use `reportUploadProgress` and `reportDownloadProgress` instead.
- **Check `event.total`.** It comes from the `Content-Length` header, so it is `undefined` when the server does not send one. With a compressed (gzip) response it is the **compressed** size, while `loaded` counts the unpacked bytes, so the percentage can pass 100.
- **Without `observe: 'events'`** you only get the final body, and the progress events are not delivered to you.
- `withXhr()` is only for the browser: on the server ([[ssr|SSR]]) it is deprecated and planned for removal in Angular 23.

## Say it like this

"For progress I pass reportDownloadProgress or reportUploadProgress with observe 'events', and I get progress events with loaded and total bytes. Download progress works with the default fetch backend. Upload progress doesn't: fetch can't report it, and in my demo it threw NG02824. With provideHttpClient(withXhr()) the same upload reported its progress. The old reportProgress flag is deprecated since Angular 22. And I always check total, because it comes from Content-Length and can be missing."
