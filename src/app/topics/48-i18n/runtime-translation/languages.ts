import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import localeJa from '@angular/common/locales/ja';
import { clearTranslations, loadTranslations } from '@angular/localize';
import fr from '../../../../locale/messages.fr.json';
import ja from '../../../../locale/messages.ja.json';

export type Language = 'en-US' | 'fr' | 'ja';

export const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'en-US', label: 'English' },
  { id: 'fr', label: 'Français' },
  { id: 'ja', label: '日本語' },
];

const TRANSLATIONS: Record<Language, Record<string, string> | null> = {
  'en-US': null, // the source language needs no translations
  fr: fr.translations,
  ja: ja.translations,
};

registerLocaleData(localeFr);
registerLocaleData(localeJa);

/**
 * Switches $localize to a language. Call it before Angular creates the components that use it:
 * a template's messages are translated once, when its component type is first created.
 */
export function useLanguage(language: Language): void {
  clearTranslations();
  const translations = TRANSLATIONS[language];
  if (translations) loadTranslations(translations);
  $localize.locale = language;
}

/** Back to the source language (what the rest of the site uses). */
export function resetLanguage(): void {
  clearTranslations();
  $localize.locale = undefined;
}
