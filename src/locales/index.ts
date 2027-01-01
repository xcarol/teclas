import type { LocaleId, TranslationDictionary } from '../types/i18n';
import { es } from './es';

export const DEFAULT_LOCALE: LocaleId = 'es';

export const LOCALES: Readonly<Record<LocaleId, TranslationDictionary>> = {
  es,
};

export function getTranslations(locale: LocaleId): TranslationDictionary {
  return LOCALES[locale];
}
