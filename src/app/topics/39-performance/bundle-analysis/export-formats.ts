import { Injectable } from '@angular/core';

/** The demo imports only this list from this file… */
export const EXPORT_FORMATS = ['CSV', 'PDF', 'XLSX'];

// …and this providedIn 'root' class, never injected, comes along with the file
@Injectable({ providedIn: 'root' })
export class XlsxExporter {
  readonly signature = 'XLSX-EXPORTER-7733';

  export(rows: string[][]): string {
    return `xlsx with ${rows.length} rows`;
  }
}
