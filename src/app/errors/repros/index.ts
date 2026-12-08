import { LazyDefault } from '@core/models/topic.model';
import { ReproPair } from './repro';

/** The runnable scenarios of each runtime error, loaded only when an error page needs them. */
export const REPROS: Record<string, LazyDefault<ReproPair[]>> = {
  NG0100: () => import('./ng0100'),
  NG0200: () => import('./ng0200'),
  NG0201: () => import('./ng0201'),
  NG0203: () => import('./ng0203'),
  NG0204: () => import('./ng0204'),
  NG0303: () => import('./ng0303'),
  NG0315: () => import('./ng0315'),
  NG0317: () => import('./ng0317'),
  NG0600: () => import('./ng0600'),
  NG0601: () => import('./ng0601'),
  NG0602: () => import('./ng0602'),
  NG0911: () => import('./ng0911'),
  NG0950: () => import('./ng0950'),
  NG0951: () => import('./ng0951'),
  NG0955: () => import('./ng0955'),
  NG0956: () => import('./ng0956'),
  NG01001: () => import('./ng01001'),
  NG01002: () => import('./ng01002'),
  NG01050: () => import('./ng01050'),
  NG01101: () => import('./ng01101'),
  NG01203: () => import('./ng01203'),
  NG01352: () => import('./ng01352'),
  NG01354: () => import('./ng01354'),
  NG02824: () => import('./ng02824'),
  NG04002: () => import('./ng04002'),
  NG04007: () => import('./ng04007'),
  NG04014: () => import('./ng04014'),
  NG04016: () => import('./ng04016'),
};
