import { dictionaries, type TranslationKey } from '@/i18n/dictionary';
import type { Language } from '@/data/locations';

export function translate(
  language: Language,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  let value: string = dictionaries[language][key];
  if (vars) {
    for (const [name, replacement] of Object.entries(vars)) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
  }
  return value;
}

export type { TranslationKey };
