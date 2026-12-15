import { Topic } from '@core/models/topic.model';

export const animationsTopic: Topic = {
  id: 47,
  slug: 'animations',
  title: 'Animations',
  part: 'extras',
  outline: ['animate-enter-leave', 'list-animations', 'view-transitions', 'legacy-animations'],
  lessons: [
    {
      slug: 'animate-enter-leave',
      title: 'Enter and leave animations: animate.enter and animate.leave',
    },
    { slug: 'list-animations', title: 'Animating lists with @for' },
    { slug: 'view-transitions', title: 'Route transitions with the View Transitions API' },
    { slug: 'legacy-animations', title: 'The old @angular/animations package and how to migrate' },
  ],
  content: () => import('./lessons'),
};
