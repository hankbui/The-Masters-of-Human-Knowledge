/**
 * THE MASTERS OF HUMAN KNOWLEDGE — i18n Runtime
 * Type-safe translation functions with locale support
 */

import en from './locales/en.json';
import zhCN from './locales/zh-CN.json';
import type { Locale } from './config';
import { defaultLocale, isValidLocale, localeConfigs } from './config';

type TranslationDict = typeof en;

const translations: Record<Locale, TranslationDict> = {
  en,
  'zh-CN': zhCN,
};

/**
 * Get translation dictionary for a locale
 */
export function getTranslations(locale: Locale): TranslationDict {
  return translations[locale] || translations[defaultLocale];
}

/**
 * Type-safe translation function
 * Supports nested keys with dot notation: t('nav.home')
 */
export function createT(locale: Locale) {
  const dict = getTranslations(locale);

  return function t(key: string, params?: Record<string, string | number>): string {
    const keys = key.split('.');
    let value: any = dict;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Fallback to English
        value = en;
        for (const fallbackKey of keys) {
          if (value && typeof value === 'object' && fallbackKey in value) {
            value = value[fallbackKey];
          } else {
            console.warn(`Translation missing: ${key} for locale ${locale}`);
            return key;
          }
        }
        break;
      }
    }

    if (typeof value !== 'string') {
      console.warn(`Translation value not a string: ${key}`);
      return key;
    }

    // Replace parameters
    if (params) {
      return value.replace(/\{(\w+)\}/g, (match, paramKey) => {
        return params[paramKey]?.toString() ?? match;
      });
    }

    return value;
  };
}

/**
 * Get locale from Astro context or URL
 */
export function getLocaleFromAstro(astro: any): Locale {
  // Try to get from URL path
  const pathname = astro.url?.pathname || '/';
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];

  if (firstSegment && (firstSegment === 'en' || firstSegment === 'zh-CN')) {
    return firstSegment;
  }

  // Try to get from cookies or accept-language header
  const cookieLang = astro.cookies?.get('locale')?.value;
  if (cookieLang && (cookieLang === 'en' || cookieLang === 'zh-CN')) {
    return cookieLang;
  }

  // Try Accept-Language header
  const acceptLang = astro.request?.headers?.get('accept-language');
  if (acceptLang) {
    if (acceptLang.includes('zh')) return 'zh-CN';
  }

  return 'en';
}

/**
 * Build localized URL path
 */
export function buildLocalizedPath(path: string, locale: Locale): string {
  if (locale === 'en') {
    return path.startsWith('/') ? path : `/${path}`;
  }
  return `/zh-CN${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Get alternate language URLs for hreflang
 */
export function getAlternateUrls(currentPath: string): Record<string, string> {
  const baseUrl = 'https://hankbui.github.io/The-Masters-of-Human-Knowledge';
  const normalizedPath = currentPath.startsWith('/') ? currentPath : `/${currentPath}`;

  return {
    en: `https://hankbui.github.io/The-Masters-of-Human-Knowledge${normalizedPath}`,
    'zh-CN': `https://hankbui.github.io/The-Masters-of-Human-Knowledge/zh-CN${normalizedPath}`,
    'x-default': `https://hankbui.github.io/The-Masters-of-Human-Knowledge${normalizedPath}`
  };
}

/**
 * Format date according to locale
 */
export function formatDate(date: Date | string, locale: Locale, format: 'year' | 'monthYear' | 'full' = 'full'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const config = localeConfigs[locale];

  if (format === 'year') {
    return d.getFullYear().toString();
  }

  const options: Intl.DateTimeFormatOptions = format === 'monthYear'
    ? { year: 'numeric', month: 'long' }
    : { year: 'numeric', month: 'long', day: 'numeric' };

  return d.toLocaleDateString(config.lang, options);
}

/**
 * Format number according to locale
 */
export function formatNumber(num: number, locale: Locale): string {
  const config = localeConfigs[locale];
  return num.toLocaleString(config.lang);
}

/**
 * Get locale display name
 */
export function getLocaleName(locale: Locale, inLocale: Locale = locale): string {
  const configs = localeConfigs[locale];
  return inLocale === 'zh-CN' ? configs.nativeName : configs.name;
}

/**
 * Relative time formatting
 */
export function formatRelativeTime(date: Date | string, locale: Locale): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  const rtf = new Intl.RelativeTimeFormat(localeConfigs[locale].lang, { numeric: 'auto' });

  if (diffDays === 0) return rtf.format(0, 'day');
  if (diffDays === 1) return rtf.format(-1, 'day');
  if (diffDays < 7) return rtf.format(-diffDays, 'day');
  if (diffDays < 30) return rtf.format(-Math.floor(diffDays / 7), 'week');
  if (diffDays < 365) return rtf.format(-Math.floor(diffDays / 30), 'month');
  return rtf.format(-Math.floor(diffDays / 365), 'year');
}

/**
 * Pluralization helper
 */
export function pluralize(count: number, locale: Locale, forms: { zero?: string; one: string; few?: string; many?: string; other: string }): string {
  const pr = new Intl.PluralRules(localeConfigs[locale].lang);
  const category = pr.select(count);
  return forms[category as keyof typeof forms] || forms.other;
}