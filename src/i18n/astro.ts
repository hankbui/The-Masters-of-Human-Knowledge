/**
 * THE MASTERS OF HUMAN KNOWLEDGE — Astro i18n Integration
 * Helper functions for Astro components and pages
 * Works with Astro's built-in i18n routing (astro.config.mjs i18n config)
 */

import type { AstroGlobal } from 'astro';
import type { Locale } from './config';
import { defaultLocale } from './config';

/**
 * Extract locale from Astro context
 * Uses Astro's built-in i18n routing locale detection
 */
export function getLocale(astro: AstroGlobal): Locale {
  // Astro's built-in i18n routing provides locale in astro.url.locale
  const locale = astro.url?.locale;
  if (locale === 'en' || locale === 'zh-CN') {
    return locale;
  }
  return 'en';
}

/**
 * Get current path without locale prefix
 * With Astro's i18n routing, astro.url.pathname is already localized
 */
export function getPathWithoutLocale(astro: AstroGlobal): string {
  // Astro's i18n routing gives us the localized pathname
  // We need to strip the locale prefix to get the base path
  const pathname = astro.url?.pathname || '/';
  const locale = getLocale(astro);
  if (locale !== 'en') {
    return pathname.replace(new RegExp(`^/zh-CN`), '') || '/';
  }
  return pathname;
}

/**
 * Get all alternate URLs for hreflang
 */
export function getAlternateUrls(astro: AstroGlobal): Record<string, string> {
  const locale = getLocale(astro);
  const pathWithoutLocale = getPathWithoutLocale(astro);
  const baseUrl = 'https://hankbui.github.io/The-Masters-of-Human-Knowledge';

  const alternates: Record<string, string> = {};

  for (const locale of ['en', 'zh-CN']) {
    const path = locale === 'en' ? pathWithoutLocale : `/zh-CN${pathWithoutLocale}`;
    alternates[locale] = `https://hankbui.github.io/The-Masters-of-Human-Knowledge${path}`;
  }
  alternates['x-default'] = `https://hankbui.github.io/The-Masters-of-Human-Knowledge${pathWithoutLocale}`;

  return alternates;
}

/**
 * Get locale-aware canonical URL
 */
export function getCanonicalUrl(astro: AstroGlobal): string {
  const locale = getLocale(astro);
  const pathWithoutLocale = getPathWithoutLocale(astro);
  const baseUrl = 'https://hankbui.github.io/The-Masters-of-Human-Knowledge';

  if (locale === 'en') {
    return `${baseUrl}${pathWithoutLocale}`;
  }

  return `${baseUrl}/zh-CN${pathWithoutLocale}`;
}

/**
 * Get hreflang links for SEO
 */
export function getHreflangLinks(astro: AstroGlobal): Array<{ hrefLang: string; href: string }> {
  const pathWithoutLocale = getPathWithoutLocale(astro);
  const baseUrl = 'https://hankbui.github.io/The-Masters-of-Human-Knowledge';

  return [
    { hrefLang: 'en', href: `${baseUrl}${pathWithoutLocale}` },
    { hrefLang: 'zh-CN', href: `${baseUrl}/zh-CN${pathWithoutLocale}` },
    { hrefLang: 'x-default', href: `${baseUrl}${pathWithoutLocale}` }
  ];
}

/**
 * Build localized URL
 */
export function buildLocalizedUrl(path: string, locale: string): string {
  if (locale === 'en') {
    return path.startsWith('/') ? path : `/${path}`;
  }
  return `/zh-CN${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Create translation function for use in Astro components
 */
export async function createT(astro: AstroGlobal) {
  const locale = getLocale(astro);
  const { createT: createTInternal } = await import('./index.js');
  return createTInternal(locale);
}

/**
 * Get locale-aware canonical URL
 */
export function getCanonicalUrl(astro: AstroGlobal): string {
  const locale = getLocale(astro);
  const pathWithoutLocale = getPathWithoutLocale(astro);
  const baseUrl = 'https://hankbui.github.io/The-Masters-of-Human-Knowledge';

  if (locale === 'en') {
    return `${baseUrl}${pathWithoutLocale}`;
  }

  return `${baseUrl}/zh-CN${pathWithoutLocale}`;
}

/**
 * Get hreflang links for SEO
 */
export function getHreflangLinks(astro: AstroGlobal): Array<{ hrefLang: string; href: string }> {
  const pathWithoutLocale = getPathWithoutLocale(astro);
  const baseUrl = 'https://hankbui.github.io/The-Masters-of-Human-Knowledge';

  return [
    { hrefLang: 'en', href: `${baseUrl}${pathWithoutLocale}` },
    { hrefLang: 'zh-CN', href: `${baseUrl}/zh-CN${pathWithoutLocale}` },
    { hrefLang: 'x-default', href: `${baseUrl}${pathWithoutLocale}` }
  ];
}