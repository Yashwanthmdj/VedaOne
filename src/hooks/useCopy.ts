import { useGuestStore } from '@/state/guestStore';
import { translate, type TranslationKey } from '@/i18n';

export function useCopy() {
  const language = useGuestStore((state) => state.language);
  return (key: TranslationKey, vars?: Record<string, string | number>) => translate(language, key, vars);
}
