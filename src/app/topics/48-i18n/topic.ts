import { Topic } from '@core/models/topic.model';

export const i18nTopic: Topic = {
  id: 48,
  slug: 'i18n',
  title: 'Internationalization (i18n)',
  part: 'extras',
  outline: ['localize', 'locale-pipes', 'runtime-translation', 'rtl'],
  lessons: [
    { slug: 'localize', title: 'Marking text for translation: i18n and $localize' },
    { slug: 'locale-pipes', title: 'Dates, numbers and currencies in any locale' },
    { slug: 'runtime-translation', title: 'Loading translations: build time or runtime' },
    { slug: 'rtl', title: 'Right-to-left languages' },
  ],
  content: () => import('./lessons'),
};
