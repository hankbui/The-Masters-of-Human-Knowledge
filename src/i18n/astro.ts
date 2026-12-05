/**
 * THE MASTERS OF HUMAN KNOWLEDGE — Astro i18n Integration
 * Helper functions for Astro components and pages
 */

import type { AstroGlobal } from 'astro';
import type { Locale } from './config';
import { defaultLocale, isValidLocale, getLocaleFromPath } from './config';

/**
 * Extract locale from Astro context
 */
export function getLocale(astro: AstroGlobal): Locale {
  // Check URL path first
  const pathname = astro.url?.pathname || '/';
  const pathLocale = getLocaleFromPath(pathname);
  if (isValidLocale(pathLocale)) {
    return pathLocale;
  }

  // Check cookies
  const cookieLang = astro.cookies?.get('locale')?.value;
  if (cookieLang && isValidLocale(cookieLang)) {
    return cookieLang;
  }

  // Check Accept-Language header
  const acceptLang = astro.request?.headers?.get('accept-language');
  if (acceptLang) {
    if (acceptLang.includes('zh')) return 'zh-CN';
  }

  return defaultLocale;
}

/**
 * Get current path without locale prefix
 */
export function getPathWithoutLocale(astro: AstroGlobal): string {
  const pathname = astro.url?.pathname || '/';
  const locale = getLocale(astro);
  if (locale !== defaultLocale) {
    return pathname.replace(new RegExp(`^/${locale}`), '') || '/';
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
    alternates[locale] = `${baseUrl}${path}`;
  }
  alternates['x-default'] = `https://hankbui.github.io/The-Masters-of-Human-Knowledge${pathWithoutLocale}`;

  return alternates;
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
 * Middleware helper to handle locale routing
 * Add to middleware.ts for automatic locale detection
 */
export function localeMiddleware(astro: AstroGlobal) {
  const locale = getLocale(astro);
  const pathname = astro.url.pathname;

  // If no locale in path and not default, redirect to localized path
  if (locale !== defaultLocale && !pathname.startsWith(`/${locale}`)) {
    const newPath = `/${locale}${pathname}`;
    return astro.redirect(newPath, 302);
  }

  return null;
}

/**
 * Get locale-aware canonical URL
 */
export function getCanonicalUrl(astro: AstroGlobal): string {
  const locale = getLocale(astro);
  const pathWithoutLocale = getPathWithoutLocale(astro);
  const baseUrl = 'https://hankbui.github.io/The-Masters-of-Human-Knowledge';

  if (locale === defaultLocale) {
    return `${baseUrl}${pathWithoutLocale}`;
  }

  return `${baseUrl}/${locale}${pathWithoutLocale}`;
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