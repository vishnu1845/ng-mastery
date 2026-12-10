import { Pipe, PipeTransform } from '@angular/core';

/** A pipe used only inside a @defer block. */
@Pipe({ name: 'shout' })
export class ShoutPipe implements PipeTransform {
  transform(value: string): string {
    return `${value.toUpperCase()}!`;
  }
}
