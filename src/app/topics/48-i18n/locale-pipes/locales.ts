import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import localeFr from '@angular/common/locales/fr';
import localeHi from '@angular/common/locales/hi';
import localeJa from '@angular/common/locales/ja';

/** The locales this lesson formats for. en-US is built into Angular; the rest need their data. */
export const LOCALES = ['en-US', 'fr', 'de', 'ja', 'hi'] as const;
export type Locale = (typeof LOCALES)[number];

registerLocaleData(localeFr);
registerLocaleData(localeDe);
registerLocaleData(localeJa);
registerLocaleData(localeHi);
