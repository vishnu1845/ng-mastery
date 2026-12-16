import { HttpEventType, HttpInterceptorFn, withInterceptors } from '@angular/common/http';
import { Component, EnvironmentInjector, inject } from '@angular/core';
import { firstValueFrom, tap } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { ScenarioApi, ScenarioApiOptions, until, withApi } from '../_shared/scenario-api';
import { checkFile, FileUploader } from './file-uploader';

/** A file of `kb` kilobytes, made in memory. */
const fakeFile = (name: string, kb: number, type: string) =>
  new File([new Uint8Array(kb * 1024)], name, { type });

const PHOTO = () => fakeFile('ramen.png', 300, 'image/png');

@Component({
  selector: 'app-file-upload-demo',
  imports: [CaseList, FileUploader],
  templateUrl: './file-upload-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class FileUploadDemo {
  private readonly env = inject(EnvironmentInjector);

  /** The uploader on a fresh backend, sending to `url`. */
  private uploader(
    url: string,
    run: (uploader: FileUploader, api: ScenarioApi) => Promise<string>,
    options: ScenarioApiOptions = {},
  ): Promise<string> {
    return withApi(this.env, options, (api) =>
      measure(FileUploader, api.injector, (box) => {
        box.ref.setInput('url', url);
        return run(box.instance, api);
      }),
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'checkFile(): a 300 KB PNG, a 2 MB PDF, an .exe',
      run: () =>
        [
          PHOTO(),
          fakeFile('menu.pdf', 2048, 'application/pdf'),
          fakeFile('setup.exe', 10, 'application/x-msdownload'),
        ]
          .map((file) => checkFile(file) ?? `${file.name}: ok`)
          .join(' · '),
    },
    {
      code: 'Upload the 300 KB PNG as FormData with reportUploadProgress: true',
      run: () => {
        const seen: number[] = [];
        const spy: HttpInterceptorFn = (req, next) =>
          next(req).pipe(
            tap((event) => {
              if (event.type === HttpEventType.UploadProgress && event.total) {
                seen.push(Math.round((100 * event.loaded) / event.total));
              }
            }),
          );
        return this.uploader(
          'api/upload?delay=200',
          async (uploader) => {
            uploader.choose(PHOTO());
            await uploader.upload();
            return `progress: ${seen.join(', ')} % · ${uploader.result()}`;
          },
          { features: [withInterceptors([spy])] },
        );
      },
    },
    {
      code: 'Click Cancel when the bar passes 50%',
      run: () =>
        this.uploader('api/upload?delay=400', async (uploader, api) => {
          uploader.choose(PHOTO());
          const done = uploader.upload();
          await until(() => uploader.percent() >= 50);
          uploader.cancel();
          await done;
          return `stopped at ${uploader.percent()}% · cancelled requests: ${api.server.cancelled} · result: ${uploader.result() || 'none'}`;
        }),
    },
    {
      code: 'Choose the .exe, then click Upload',
      run: () =>
        this.uploader('api/upload', async (uploader, api) => {
          uploader.choose(fakeFile('setup.exe', 10, 'application/x-msdownload'));
          await uploader.upload();
          return `error: ${uploader.error()} · requests: ${api.server.log.length}`;
        }),
    },
    {
      code: 'The server fails: api/upload?fail=500',
      run: () =>
        this.uploader('api/upload?fail=500', async (uploader) => {
          uploader.choose(PHOTO());
          await uploader.upload();
          return `error: ${uploader.error()} · uploading: ${uploader.uploading()}`;
        }),
    },
    {
      code: 'The Content-Type Angular sets: FormData body vs the File itself',
      run: () => {
        const types: string[] = [];
        const spy: HttpInterceptorFn = (req, next) => {
          types.push(
            `${req.body instanceof FormData ? 'FormData' : 'File'}: ${req.detectContentTypeHeader() ?? 'none (the browser writes multipart/form-data; boundary=…)'}`,
          );
          return next(req);
        };
        return withApi(this.env, { features: [withInterceptors([spy])] }, async (api) => {
          const body = new FormData();
          body.append('file', PHOTO());
          await firstValueFrom(api.http.post('api/upload', body));
          await firstValueFrom(api.http.post('api/upload', PHOTO()));
          return types.join(' · ');
        });
      },
    },
  ];
}
