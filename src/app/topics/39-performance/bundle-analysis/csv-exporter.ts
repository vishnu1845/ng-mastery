import { Injectable } from '@angular/core';

// TREE-SHAKABLE: providedIn 'root', and no file imports this one. The build never sees it
@Injectable({ providedIn: 'root' })
export class CsvExporter {
  readonly signature = 'CSV-EXPORTER-7731';

  export(rows: string[][]): string {
    return rows.map((row) => row.join(',')).join('\n');
  }
}
