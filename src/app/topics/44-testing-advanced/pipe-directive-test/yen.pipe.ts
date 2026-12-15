import { Pipe, PipeTransform } from '@angular/core';

/** 1234 → "¥1,234". A pure function: test it with `new`. */
@Pipe({ name: 'yen' })
export class YenPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return value == null ? '—' : `¥${Math.round(value).toLocaleString('en-US')}`;
  }
}
