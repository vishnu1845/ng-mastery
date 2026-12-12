import { Injectable } from '@angular/core';

// NOT TREE-SHAKABLE: listed in a providers array. The array imports the class, so it ships
// even though nothing injects it
@Injectable()
export class PdfExporter {
  readonly signature = 'PDF-EXPORTER-7732';

  export(rows: string[][]): string {
    return `%PDF ${rows.length} rows`;
  }
}
