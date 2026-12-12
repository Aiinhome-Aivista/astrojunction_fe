import React, { useEffect } from 'react';
import { SEOProps, DEFAULT_SEO } from '../config/seoConfig';
import { CANONICAL_ORIGIN, canonicalUrl, normalizePath } from '../seo/site';
import { resolveRoute, isNoindexPath } from '../seo/routes';
import { jsonLdFor } from '../seo/staticHtml';

function updateMetaTag(attrName: 'name' | 'property', attrValue: string, content: string | undefined) {
  if (!content) return;
  let element = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function updateLinkTag(rel: string, href: string | undefined) {
  if (!href) {
    document.querySelector(`link[rel="${rel}"]`)?.remove();
    return;
  }
  let element = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

function updateJsonLd(schemaData: Record<string, any> | undefined) {
  const SCRIPT_ID = 'astro-dynamic-jsonld';
  // Drop the build-time prerendered JSON-LD so the document never carries duplicates.
  document.querySelectorAll(`script[type="application/ld+json"]:not(#${SCRIPT_ID})`).forEach((el) => el.remove());
  let scriptElement = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;

  if (!schemaData) {
    if (scriptElement) {
      scriptElement.remove();
    }
    return;
  }

  if (!scriptElement) {
    scriptElement = document.createElement('script');
    scriptElement.id = SCRIPT_ID;
    scriptElement.type = 'application/ld+json';
    document.head.appendChild(scriptElement);
  }

  try {
    scriptElement.textContent = JSON.stringify(schemaData);
  } catch (err) {
    console.warn('[SEO] Failed to serialize JSON-LD:', err);
  }
}

/**
 * Custom Hook: useSEO
 * Dynamically synchronizes document title, meta tags, OpenGraph, Twitter Cards,
 * and JSON-LD structured data with component state.
 */
export function useSEO(props: Partial<SEOProps> & { useRegistry?: boolean; noindex?: boolean }) {
  const pathname = typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/';
  // Registry (src/seo/routes.ts) is the source of truth for indexable URLs, so the client-side
  // head always agrees with the prerendered HTML Googlebot receives first.
  const route = props.useRegistry ? resolveRoute(pathname) : null;

  const title = route?.title || props.title || DEFAULT_SEO.title;
  const description = route?.description || props.description || DEFAULT_SEO.description;
  const keywords = props.keywords?.length ? props.keywords.join(', ') : DEFAULT_SEO.keywords?.join(', ');

  const rawImage = route?.ogImage || props.ogImage || DEFAULT_SEO.ogImage || '/golden_zodiac_wheel.jpg';
  const ogImage = rawImage.startsWith('/') ? `${CANONICAL_ORIGIN}${rawImage}` : rawImage;

  // Canonical is always https + www, path only (no query / hash / trailing slash).
  const canonicalHref = props.canonical
    ? props.canonical
    : route
      ? canonicalUrl(route.path)
      : props.useRegistry
        ? undefined
        : canonicalUrl(pathname);

  const robots = props.noindex || (props.useRegistry && !route && isNoindexPath(pathname))
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large';

  const ogType = route?.ogType || props.ogType || DEFAULT_SEO.ogType || 'website';
  const registryLd = route ? jsonLdFor(route.path) : undefined;
  const jsonLd = props.jsonLd || registryLd || (props.useRegistry ? undefined : DEFAULT_SEO.jsonLd);

  useEffect(() => {
    document.title = title;
    updateMetaTag('name', 'description', description);
    if (keywords) updateMetaTag('name', 'keywords', keywords);
    updateMetaTag('name', 'robots', robots);

    updateMetaTag('property', 'og:title', title);
    updateMetaTag('property', 'og:description', description);
    updateMetaTag('property', 'og:image', ogImage);
    updateMetaTag('property', 'og:url', canonicalHref);
    updateMetaTag('property', 'og:type', ogType);
    updateMetaTag('property', 'og:site_name', 'Astro Junction');

    updateMetaTag('name', 'twitter:card', 'summary_large_image');
    updateMetaTag('name', 'twitter:title', title);
    updateMetaTag('name', 'twitter:description', description);
    updateMetaTag('name', 'twitter:image', ogImage);

    updateLinkTag('canonical', canonicalHref);
    updateJsonLd(jsonLd);
  }, [title, description, keywords, ogImage, canonicalHref, ogType, jsonLd, robots]);
}

/**
 * Declarative Component: <SEO />
 * Usage: <SEO title="..." description="..." ogImage="..." />
 */
export const SEO: React.FC<Partial<SEOProps> & { useRegistry?: boolean; noindex?: boolean }> = (props) => {
  useSEO(props);
  return null;
};
