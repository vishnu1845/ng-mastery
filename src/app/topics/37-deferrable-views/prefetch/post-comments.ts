import { Component } from '@angular/core';
import { StateTimeline } from '../_shared/state-timeline';
import { CommentThread } from './comment-thread';
import { QuestionThread } from './question-thread';

/** The same slow chunk (1.2 s) twice: without prefetch, and prefetched when the browser is idle. */
@Component({
  selector: 'app-post-comments',
  imports: [CommentThread, QuestionThread, StateTimeline],
  template: `
    <div class="sides">
      <app-state-timeline class="side" data-testid="plain">
        <h4 class="side-title">on interaction</h4>
        @defer (on interaction) {
          <app-comment-thread />
        } @placeholder {
          <button type="button" class="state" data-state="placeholder">Show comments</button>
        } @loading {
          <p class="state state-loading" data-state="loading">Loading comments…</p>
        }
      </app-state-timeline>

      <app-state-timeline class="side" data-testid="prefetched">
        <h4 class="side-title">on interaction; prefetch on idle</h4>
        @defer (on interaction; prefetch on idle) {
          <app-question-thread />
        } @placeholder {
          <button type="button" class="state" data-state="placeholder">Show questions</button>
        } @loading {
          <p class="state state-loading" data-state="loading">Loading questions…</p>
        }
      </app-state-timeline>
    </div>
  `,
  styleUrl: '../_shared/defer-lesson.scss',
})
export class PostComments {}
