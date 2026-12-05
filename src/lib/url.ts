/**
 * THE MASTERS OF HUMAN KNOWLEDGE — Centralized URL Utility
 * Single source of truth for all internal URL generation.
 * Uses Astro's configured base path consistently.
 */

// Get base path from Astro's injected environment or fallback to config
const BASE_PATH = import.meta.env.BASE_URL?.replace(/\/$/, '') || '/The-Masters-of-Human-Knowledge';

/**
 * Normalize a path segment: ensure it starts with / and ends with /
 */
function normalizePath(path: string): string {
  if (!path) return '/';
  const cleaned = path.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

/**
 * Build an absolute internal URL with the configured base path.
 * Use this for ALL internal navigation links.
 * 
 * @param path - Path relative to site root (e.g., '/fields/psychology/')
 * @returns Full URL with base path (e.g., '/The-Masters-of-Human-Knowledge/fields/psychology/')
 */
export function buildInternalUrl(path: string): string {
  if (!path) return BASE_PATH + '/';
  
  const normalized = normalizePath(path);
  
  // Handle absolute URLs (external) - pass through unchanged
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('mailto:') || path.startsWith('tel:')) {
    return path;
  }
  
  // Handle anchor links
  if (path.startsWith('#')) {
    return path;
  }
  
  // Ensure base path doesn't have trailing slash for concatenation
  const base = BASE_PATH.replace(/\/$/, '');
  const fullPath = normalized.startsWith('/') ? normalized : `/${normalized}`;
  
  return `${base}${fullPath}`;
}

/**
 * Build a URL for an entity detail page.
 * 
 * @param entityType - Entity type (master, book, field, school, concept, collection)
 * @param slug - Entity slug
 * @returns Full URL with base path
 */
export function buildEntityUrl(entityType: 'master' | 'book' | 'field' | 'school' | 'concept' | 'collection', slug: string): string {
  const typeMap: Record<string, string> = {
    'master': 'masters',
    'book': 'books',
    'field': 'fields',
    'school': 'schools',
    'concept': 'concepts',
    'collection': 'collections',
  };
  
  const typePath = typeMap[entityType] || entityType;
  return buildInternalUrl(`/${typePath}/${slug}/`);
}

/**
 * Build a URL for a listing/index page.
 * 
 * @param entityType - Entity type (masters, books, fields, schools, concepts, collections)
 * @returns Full URL with base path
 */
export function buildListingUrl(entityType: 'masters' | 'books' | 'fields' | 'schools' | 'concepts' | 'collections'): string {
  return buildInternalUrl(`/${entityType}/`);
}

/**
 * Build a URL with query parameters.
 * 
 * @param basePath - Base path (e.g., '/fields/psychology/')
 * @param params - Query parameters object
 * @returns Full URL with base path and query string
 */
export function buildUrlWithParams(basePath: string, params: Record<string, string | number | undefined | null>): string {
  const url = buildInternalUrl(basePath);
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  
  const queryString = searchParams.toString();
  return queryString ? `${url}?${queryString}` : url;
}

/**
 * Build the search URL with query parameters.
 * 
 * @param params - Search parameters
 * @returns Full search URL with base path
 */
export function buildSearchUrl(params: Record<string, string | number | undefined | null> = {}): string {
  return buildUrlWithParams('/search', params);
}

/**
 * Get the base path for use in components.
 * Useful for constructing relative asset paths.
 */
export function getBasePath(): string {
  return BASE_PATH.replace(/\/$/, '');
}

/**
 * Build a canonical URL for SEO.
 * 
 * @param path - Path relative to site root
 * @returns Full canonical URL
 */
export function buildCanonicalUrl(path: string): string {
  const siteUrl = 'https://hankbui.github.io';
  return `${siteUrl}${buildInternalUrl(path)}`;
}

/**
 * Check if a URL is internal (belongs to this site).
 * 
 * @param url - URL to check
 * @returns true if internal
 */
export function isInternalUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('#')) return true;
  if (url.startsWith('/')) return true;
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url.startsWith('https://hankbui.github.io/The-Masters-of-Human-Knowledge/');
  }
  return false;
}

/**
 * Resolve a potentially relative URL against the base path.
 * 
 * @param url - URL to resolve
 * @returns Resolved absolute URL
 */
export function resolveUrl(url: string): string {
  if (!url) return BASE_PATH + '/';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:') || url.startsWith('tel:')) {
    return url;
  }
  if (url.startsWith('#')) return url;
  return buildInternalUrl(url);
}

/**
 * Get the site URL for SEO metadata.
 */
export function getSiteUrl(): string {
  return 'https://hankbui.github.io';
}

/**
 * Build an asset URL (for images, CSS, JS).
 * Assets are served from the base path.
 * 
 * @param assetPath - Asset path relative to public/ or dist/_assets/
 * @returns Full asset URL
 */
export function buildAssetUrl(assetPath: string): string {
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return buildInternalUrl(normalized);
}

// Export base path constant for rare cases where it's needed directly
export { BASE_PATH };