/**
 * THE MASTERS OF HUMAN KNOWLEDGE — i18n Configuration
 * Supports English (en) and Chinese (zh-CN) following Astro best practices
 */

export const locales = {
  en: 'English',
  'zh-CN': '中文',
} as const;

export type Locale = keyof typeof locales;

export const defaultLocale: Locale = 'en';

export const localeConfigs: Record<Locale, { lang: string; dir: 'ltr' | 'rtl'; name: string; nativeName: string }> = {
  en: { lang: 'en', dir: 'ltr', name: 'English', nativeName: 'English' },
  'zh-CN': { lang: 'zh-CN', dir: 'ltr', name: 'Chinese (Simplified)', nativeName: '中文' },
};

export function isValidLocale(locale: string): locale is Locale {
  return locale in locales;
}

export function getLocaleFromPath(pathname: string): Locale {
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];
  if (isValidLocale(firstSegment)) {
    return firstSegment;
  }
  return defaultLocale;
}

export function getPathWithoutLocale(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];
  if (isValidLocale(firstSegment)) {
    return '/' + segments.slice(1).join('/');
  }
  return pathname;
}

export function buildLocalizedPath(path: string, locale: Locale): string {
  if (locale === defaultLocale) {
    return path;
  }
  return `/${locale}${path}`;
}

export function getAlternateUrls(currentPath: string): Record<Locale, string> {
  const basePath = '/The-Masters-of-Human-Knowledge';
  const alternates: Record<Locale, string> = {} as Record<Locale, string>;
  
  for (const locale of Object.keys(locales) as Locale[]) {
    const localePath = locale === defaultLocale ? currentPath : `/${locale}${currentPath}`;
    alternates[locale] = `https://hankbui.github.io${basePath}${localePath}`;
  }
  
  return alternates;
}