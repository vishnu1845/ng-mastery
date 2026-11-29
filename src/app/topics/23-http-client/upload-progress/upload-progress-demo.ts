import { HttpClient, HttpErrorResponse, HttpEvent, HttpEventType } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { mockApiInterceptor } from '@core/mock-api/mock-api-interceptor';
import { lastValueFrom, Observable, tap } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { localHttpClient } from '../_shared/http-tools';

interface Progress {
  events: number;
  loaded: number;
  total: number | undefined;
  done: string | null;
}

const EMPTY_PROGRESS: Progress = { events: 0, loaded: 0, total: undefined, done: null };
const FILE_SIZE = 2_000_000;
let download = 0;

/** Real download progress over fetch, upload progress over XHR, and what fetch says about uploads. */
@Component({
  imports: [CaseList],
  selector: 'app-upload-progress-demo',
  styleUrl: './upload-progress-demo.scss',
  templateUrl: './upload-progress-demo.html',
})
export default class UploadProgressDemo {
  // THE APP'S CLIENT: fetch
  private readonly http = inject(HttpClient);
  // UPLOADS NEED XHR: provideHttpClient(withXhr()), here with the mock server in front
  private readonly uploadHttp = localHttpClient({ xhr: true, interceptors: [mockApiInterceptor] });
  // A PLAIN XHR CLIENT, no mock: requests really go out
  private readonly xhrHttp = localHttpClient({ xhr: true });

  protected readonly download = signal<Progress>(EMPTY_PROGRESS);
  protected readonly upload = signal<Progress>(EMPTY_PROGRESS);

  // DOWNLOAD PROGRESS: works with fetch
  protected startDownload(): void {
    this.download.set({ ...EMPTY_PROGRESS, done: 'downloading…' });
    this.http
      .get<unknown[]>(`demo-data/catalog.json?download=${++download}`, {
        reportDownloadProgress: true,
        observe: 'events',
      })
      .subscribe((event) => {
        if (event.type === HttpEventType.DownloadProgress) {
          this.download.update((p) => ({
            ...p,
            events: p.events + 1,
            loaded: event.loaded,
            total: event.total,
          }));
        }
        if (event.type === HttpEventType.Response) {
          this.download.update((p) => ({ ...p, done: `${event.body?.length} products` }));
        }
      });
  }

  // UPLOAD PROGRESS: needs XHR
  protected startUpload(): void {
    this.upload.set({ ...EMPTY_PROGRESS, done: 'uploading…' });
    this.uploadHttp
      .post<{ size: number }>('api/upload?delay=1500', fakeFile(), {
        reportUploadProgress: true,
        observe: 'events',
      })
      .subscribe((event) => {
        if (event.type === HttpEventType.UploadProgress) {
          this.upload.update((p) => ({
            ...p,
            events: p.events + 1,
            loaded: event.loaded,
            total: event.total,
          }));
        }
        if (event.type === HttpEventType.Response) {
          this.upload.update((p) => ({ ...p, done: `${event.status} Created` }));
        }
      });
  }

  protected percent(progress: Progress): number {
    return progress.total ? Math.round((progress.loaded / progress.total) * 100) : 0;
  }

  protected readonly cases: Case[] = [
    {
      code: "http.post(url, file, { reportUploadProgress: true, observe: 'events' })\n// provideHttpClient(): fetch",
      run: () => this.tryUpload(this.http),
    },
    {
      code: "http.post(url, file, { reportUploadProgress: true, observe: 'events' })\n// provideHttpClient(withXhr())",
      run: () => this.tryUpload(this.xhrHttp),
    },
  ];

  /** A real upload to this site, which has no upload endpoint: what happens on the way? */
  private async tryUpload(http: HttpClient): Promise<string> {
    let uploads = 0;
    let last = 0;
    const events$: Observable<HttpEvent<unknown>> = http
      .post('demo-data/upload', fakeFile(), { reportUploadProgress: true, observe: 'events' })
      .pipe(
        tap((event) => {
          if (event.type === HttpEventType.UploadProgress) {
            uploads++;
            last = event.total ? Math.round((event.loaded / event.total) * 100) : 0;
          }
        }),
      );
    try {
      await lastValueFrom(events$);
      return `uploaded, ${uploads} progress events`;
    } catch (error) {
      const failure = error as HttpErrorResponse;
      const cause = failure.error instanceof Error ? failure.error.message : '';
      return uploads
        ? `${uploads} upload progress event(s), last ${last}%. then the server answered ${failure.status}, because this site has no upload endpoint`
        : `no progress: status ${failure.status}, ${cause}`;
    }
  }
}

function fakeFile(): Blob {
  return new Blob([new Uint8Array(FILE_SIZE)], { type: 'application/octet-stream' });
}
