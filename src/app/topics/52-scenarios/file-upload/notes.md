## Definition

A **file upload** screen picks a file with `<input type="file">`, **checks it in the browser** (type and size) before sending anything, and posts it as **[[multipart-form-data|`FormData`]]**. With `observe: 'events'` and `reportUploadProgress: true`, [[http-client|`HttpClient`]] emits `UploadProgress` events, which drive a progress bar. **Cancel** is just `unsubscribe()`: Angular aborts the request. Since Angular 22 the default backend is `fetch`, which can't report upload progress, so a real app adds **`withXhr()`** to `provideHttpClient()`.

## Example

```ts
// app.config.ts: upload progress needs the XHR backend
provideHttpClient(withXhr());
```

```ts
const MAX_BYTES = 1024 * 1024;
const ALLOWED = ['image/png', 'image/jpeg', 'application/pdf'];

export function checkFile(file: File): string | null {
  if (!ALLOWED.includes(file.type)) return `${file.name}: only PNG, JPEG or PDF files`;
  if (file.size > MAX_BYTES) return `${file.name}: ${(file.size / MAX_BYTES).toFixed(1)} MB, the limit is 1 MB`;
  return null;
}

upload() {
  const body = new FormData();
  body.append('file', this.file()!, this.file()!.name);
  this.running = this.http
    .post<{ size: number }>('api/upload', body, { reportUploadProgress: true, observe: 'events' })
    .pipe(finalize(() => this.uploading.set(false)))
    .subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.percent.set(Math.round((100 * event.loaded) / event.total));
        }
        if (event.type === HttpEventType.Response) this.result.set(`Uploaded ${event.body?.size} bytes`);
      },
      error: (error) => this.error.set(errorText(error)),
    });
}

cancel() {
  this.running?.unsubscribe(); // aborts the request
}
```

## Key points

- **Measured in the demo** (the mock server reports progress in 10% steps):

  | Measured                                                       | Result                                                                                         |
  | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
  | `checkFile()`: a 300 KB PNG, a 2 MB PDF, an `.exe`             | ok · "2.0 MB, the limit is 1 MB" · "only PNG, JPEG or PDF files"                               |
  | Upload the PNG as `FormData` with `reportUploadProgress: true` | progress 10, 20 … 100% · "Uploaded 307200 bytes (status 201)"                                  |
  | Cancel when the bar passes 50%                                 | stopped at 50% · 1 cancelled request · no result                                               |
  | Choose the `.exe`, then click Upload                           | the error shows · 0 requests                                                                   |
  | The server fails (`?fail=500`)                                 | error: 500 Forced 500 error · uploading: false (the button works again)                        |
  | The Content-Type Angular sets for each body                    | `FormData`: none, the browser writes `multipart/form-data; boundary=…` · a `File`: `image/png` |

- **Never set `Content-Type` yourself for `FormData`.** The browser must add the `boundary=` part; a hand-written `multipart/form-data` header has no boundary and the server can't read the body.
- **`FormData` or the raw file?** `FormData` can carry extra fields (`body.append('albumId', '7')`) and is what most backends expect. Sending the `File` itself is simpler (one file, its own type) and works well with signed upload URLs.
- **Check in the browser, then on the server.** The `accept` attribute and `checkFile()` give quick feedback and save a pointless upload, but anyone can change the browser; the server checks again.
- **`reportProgress` is deprecated in v22.** Use `reportUploadProgress` and `reportDownloadProgress`. With the default `fetch` backend, `reportUploadProgress: true` fails before sending with NG02824 (the HTTP topic's upload-progress lesson measures it); add `withXhr()`.
- **`finalize()` resets the busy state** for every ending: done, error or cancel. Without it, a failed upload leaves the button disabled.
- **Reset the input** (`input.value = ''`) after reading the file, or choosing the same file again fires no `change` event.
- Big files: upload in parts or straight to cloud storage with a signed URL; several files: one request each with `mergeMap` and a concurrency limit, each with its own bar.

## Say it like this

"I check the file in the browser first, its type and size, then post it as FormData with observe events and reportUploadProgress true, and map the UploadProgress events to a percentage for the progress bar. Cancel just unsubscribes, which aborts the request, and finalize resets the busy flag. In version twenty-two the default fetch backend can't report upload progress, so I add withXhr. In the demo, the bar went from ten to a hundred percent, cancel stopped it at fifty, and the exe file was rejected without sending any request."
