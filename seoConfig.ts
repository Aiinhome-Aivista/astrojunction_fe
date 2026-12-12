/**
 * SEO Route Metadata Configuration (compat shim)
 *
 * The single source of truth is now `src/seo/routes.ts` (paths, titles,
 * descriptions, H1, sitemap membership) and `src/seo/content.ts` (page copy).
 * Edit those files; this module only re-exports them in the legacy shape.
 */
import { STATIC_ROUTES } from './src/seo/routes';

export interface RouteMetaData {
  title: string;
  description: string;
  h1?: string;
}

export const ROUTE_META: Record<string, RouteMetaData> = Object.fromEntries(
  STATIC_ROUTES.map((r) => [r.path, { title: r.title, description: r.description, h1: r.h1 }]),
);
