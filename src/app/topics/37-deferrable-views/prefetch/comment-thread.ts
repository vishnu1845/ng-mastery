import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// A SLOW CHUNK: this file arrives 1200 ms after something asks for it
await slowNetwork(1200);
const arrived = Math.round(performance.now());

/** Comments under a post. Shows when its chunk arrived, to compare with the click. */
@Component({
  selector: 'app-comment-thread',
  host: { 'data-state': 'content' },
  template:
    '<p class="state">3 comments · this chunk arrived {{ arrived }} ms after the page opened</p>',
})
export class CommentThread {
  protected readonly arrived = arrived;
}
