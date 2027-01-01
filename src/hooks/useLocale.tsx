import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_LAYOUT, getKeyboardLayout } from '../layouts';
import { DEFAULT_LOCALE, getTranslations } from '../locales';
import type { LocaleId, TranslationDictionary } from '../types/i18n';
import type { KeyboardLayout, LayoutId } from '../types/keyboard';

interface LocaleContextValue {
  locale: LocaleId;
  setLocale: (locale: LocaleId) => void;
  layoutId: LayoutId;
  setLayoutId: (layoutId: LayoutId) => void;
  layout: KeyboardLayout;
  t: TranslationDictionary;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

interface LocaleProviderProps {
  children: ReactNode;
  initialLocale?: LocaleId;
  initialLayout?: LayoutId;
}

export function LocaleProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
  initialLayout = DEFAULT_LAYOUT,
}: LocaleProviderProps) {
  const [locale, setLocale] = useState<LocaleId>(initialLocale);
  const [layoutId, setLayoutId] = useState<LayoutId>(initialLayout);

  const t = useMemo(() => getTranslations(locale), [locale]);
  const layout = useMemo(() => getKeyboardLayout(layoutId), [layoutId]);

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = t.pageTitle;
  }, [t.htmlLang, t.pageTitle]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      layoutId,
      setLayoutId,
      layout,
      t,
    }),
    [locale, layoutId, layout, t],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used within a LocaleProvider.');
  }
  return ctx;
}
