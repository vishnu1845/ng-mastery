import { Component, inject } from '@angular/core';
import { JsonPipe } from '@angular/common';
import {
  ApiClient,
  AppConfig,
  AuditLogger,
  FileLogger,
  Formatter,
  FORMATTER_PROVIDERS,
  InstanceCounter,
  Logger,
} from './loggers';

/** One component, every kind of provider, and what inject() returns for each. */
@Component({
  imports: [JsonPipe],
  selector: 'app-provider-types-demo',
  styleUrl: './provider-types-demo.scss',
  templateUrl: './provider-types-demo.html',
  providers: [
    InstanceCounter,
    Logger, // shorthand for { provide: Logger, useClass: Logger }
    { provide: AuditLogger, useExisting: Logger }, // an alias: the same instance
    { provide: FileLogger, useClass: Logger }, // the same class, a new instance
    { provide: AppConfig, useValue: { apiUrl: '/api/v2', retries: 3 } },
    { provide: ApiClient, useFactory: () => new ApiClient(inject(AppConfig).apiUrl) },
    FORMATTER_PROVIDERS,
  ],
})
export default class ProviderTypesDemo {
  protected readonly logger = inject(Logger);
  protected readonly audit = inject(AuditLogger) as Logger;
  protected readonly file = inject(FileLogger) as Logger;
  protected readonly config = inject(AppConfig);
  protected readonly api = inject(ApiClient);
  protected readonly formatter = inject(Formatter);

  /** The two Logger instances that exist, whichever token reached them. */
  protected readonly instances = [this.logger, this.file];

  protected logVia(which: 'audit' | 'file'): void {
    const target = which === 'audit' ? this.audit : this.file;
    target.log(`via ${which === 'audit' ? 'AuditLogger' : 'FileLogger'}`);
  }
}
