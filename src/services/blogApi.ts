import { api, getApiBaseUrl, getToken } from './api';
import { API_ENDPOINTS } from '../config/api_config';

export interface BlogPost {
  id: number;
  slug?: string;
  title: string;
  category: string;
  sub_category?: string;
  author: string;
  date: string;
  read_time: string;
  views: number;
  status: 'Published' | 'Draft';
  tags: string[];
  image_url: string;
  pinned: number;
  preview?: string;
  content: string;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface Subcategory {
  id: number;
  name: string;
  category_id: number;
}

export const getBlogImageUrl = (url?: string): string => {
  if (!url) return '/blog_1.webp';

  let processedUrl = url;
  // If uploaded image has .png / .jpg / .jpeg, swap to .webp to save MBs
  if (processedUrl.includes('/upload/blogs_image/') && /\.(png|jpe?g)$/i.test(processedUrl)) {
    processedUrl = processedUrl.replace(/\.(png|jpe?g)$/i, '.webp');
  }

  if (processedUrl.startsWith('http://') || processedUrl.startsWith('https://') || processedUrl.startsWith('blob:') || processedUrl.startsWith('data:')) {
    return processedUrl;
  }
  // If uploaded via backend (/upload/, /uploads/, or /static/)
  if (
    processedUrl.startsWith('/upload/') || processedUrl.startsWith('upload/') ||
    processedUrl.startsWith('/uploads/') || processedUrl.startsWith('uploads/') ||
    processedUrl.startsWith('/static/') || processedUrl.startsWith('static/')
  ) {
    const base = (getApiBaseUrl() || '').replace(/\/+$/, '');
    return `${base}${processedUrl.startsWith('/') ? '' : '/'}${processedUrl}`;
  }
  // Convert standard static assets from .jpg to .webp if available
  if (processedUrl.endsWith('.jpg')) {
    const webpUrl = processedUrl.replace(/\.jpg$/, '.webp');
    return webpUrl.startsWith('/') ? webpUrl : `/${webpUrl}`;
  }
  // Local frontend assets (like /blog_1.webp)
  return processedUrl.startsWith('/') ? processedUrl : `/${processedUrl}`;
};

const blogListCache = new Map<string, BlogPost[]>();
const blogListInFlight = new Map<string, Promise<BlogPost[]>>();
const blogDetailCache = new Map<string, BlogPost>();
const blogDetailInFlight = new Map<string, Promise<BlogPost>>();

function detailCacheKey(slugOrId: string | number, lang?: string): string {
  const normLang = (lang || 'en').split('-')[0].toLowerCase();
  return `${normLang}::${String(slugOrId)}`;
}

function storeBlogDetail(blog: BlogPost | null | undefined, requestedKey: string, lang?: string): void {
  if (!blog || !blog.title) return;
  const normLang = (lang || 'en').split('-')[0].toLowerCase();
  if (normLang !== 'en' && (blog as any).translated === false) return;
  blogDetailCache.set(detailCacheKey(requestedKey, normLang), blog);
  if (blog.id) blogDetailCache.set(detailCacheKey(blog.id, normLang), blog);
  if (blog.slug) blogDetailCache.set(detailCacheKey(blog.slug, normLang), blog);
}

function invalidateBlogCaches(): void {
  blogListCache.clear();
  blogListInFlight.clear();
  blogDetailCache.clear();
  blogDetailInFlight.clear();
}

export const blogApi = {
  getCachedBlogDetail: (slugOrId: string | number, lang?: string): BlogPost | null => {
    return blogDetailCache.get(detailCacheKey(slugOrId, lang)) || null;
  },

  getBlogs: async (status?: string, lang?: string): Promise<BlogPost[]> => {
    const normLang = (lang || 'en').split('-')[0].toLowerCase();
    const listKey = `${status || 'all'}::${normLang}`;
    const cached = blogListCache.get(listKey);
    if (cached) return cached;

    const existing = blogListInFlight.get(listKey);
    if (existing) return existing;

    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (normLang && normLang !== 'en') params.append('lang', normLang);
    const qs = params.toString();
    const url = qs ? `${API_ENDPOINTS.BLOGS.LIST}?${qs}` : API_ENDPOINTS.BLOGS.LIST;

    const req = api.get<BlogPost[]>(url)
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          blogListCache.set(listKey, res);
        }
        return res;
      })
      .finally(() => {
        blogListInFlight.delete(listKey);
      });

    blogListInFlight.set(listKey, req);
    return req;
  },

  getBlog: async (id: string | number, lang?: string): Promise<BlogPost> => {
    const normLang = (lang || 'en').split('-')[0].toLowerCase();
    const key = detailCacheKey(id, normLang);
    const cached = blogDetailCache.get(key);
    if (cached) return cached;

    const existing = blogDetailInFlight.get(key);
    if (existing) return existing;

    const url = normLang && normLang !== 'en' ? `${API_ENDPOINTS.BLOGS.DETAIL(id)}?lang=${normLang}` : API_ENDPOINTS.BLOGS.DETAIL(id);
    const req = api.get<BlogPost>(url)
      .then((res) => {
        storeBlogDetail(res, String(id), normLang);
        return res;
      })
      .finally(() => {
        blogDetailInFlight.delete(key);
      });

    blogDetailInFlight.set(key, req);
    return req;
  },

  getBlogBySlug: async (slug: string, lang?: string): Promise<BlogPost> => {
    const normLang = (lang || 'en').split('-')[0].toLowerCase();
    const key = detailCacheKey(slug, normLang);
    const cached = blogDetailCache.get(key);
    if (cached) return cached;

    const existing = blogDetailInFlight.get(key);
    if (existing) return existing;

    const url = normLang && normLang !== 'en' ? `/api/blogs/slug/${slug}?lang=${normLang}` : `/api/blogs/slug/${slug}`;
    const req = api.get<BlogPost>(url)
      .then((res) => {
        storeBlogDetail(res, slug, normLang);
        return res;
      })
      .finally(() => {
        blogDetailInFlight.delete(key);
      });

    blogDetailInFlight.set(key, req);
    return req;
  },

  prefetchBlogBySlug: (slugOrId: string | number, lang?: string): void => {
    const normLang = (lang || 'en').split('-')[0].toLowerCase();
    if (!slugOrId || normLang === 'en') return;
    const key = detailCacheKey(slugOrId, normLang);
    if (blogDetailCache.has(key) || blogDetailInFlight.has(key)) return;
    blogApi.getBlogBySlug(String(slugOrId), normLang).catch(() => {});
  },

  prefetchBlogsForLang: async (blogs: BlogPost[], lang?: string): Promise<void> => {
    const normLang = (lang || 'en').split('-')[0].toLowerCase();
    if (!Array.isArray(blogs) || blogs.length === 0 || normLang === 'en') return;
    for (const b of blogs) {
      const slugOrId = b.slug || b.id;
      if (!slugOrId) continue;
      const key = detailCacheKey(slugOrId, normLang);
      if (blogDetailCache.has(key)) continue;
      try {
        await blogApi.getBlogBySlug(String(slugOrId), normLang);
      } catch {
        // Ignore background prefetch errors
      }
    }
  },

  createBlog: async (payload: any): Promise<any> => {
    const res = await api.post(API_ENDPOINTS.BLOGS.LIST, payload);
    invalidateBlogCaches();
    return res;
  },

  updateBlog: async (id: string | number, payload: any): Promise<any> => {
    const res = await api.put(API_ENDPOINTS.BLOGS.DETAIL(id), payload);
    invalidateBlogCaches();
    return res;
  },

  deleteBlog: async (id: string | number): Promise<any> => {
    const res = await api.delete(API_ENDPOINTS.BLOGS.DETAIL(id));
    invalidateBlogCaches();
    return res;
  },

  getCategories: async (): Promise<Category[]> => {
    return api.get<Category[]>(API_ENDPOINTS.BLOGS.CATEGORIES);
  },

  createCategory: async (name: string): Promise<any> => {
    return api.post(API_ENDPOINTS.BLOGS.CATEGORIES, { name });
  },

  deleteCategory: async (id: number): Promise<any> => {
    return api.delete(API_ENDPOINTS.BLOGS.CATEGORY_DETAIL(id));
  },

  getSubcategories: async (): Promise<Subcategory[]> => {
    try {
      return await api.get<Subcategory[]>(API_ENDPOINTS.BLOGS.SUBCATEGORIES);
    } catch {
      return [];
    }
  },

  createSubcategory: async (name: string, categoryId: number): Promise<any> => {
    return api.post(API_ENDPOINTS.BLOGS.SUBCATEGORIES, { name, category_id: categoryId });
  },

  deleteSubcategory: async (id: number): Promise<any> => {
    return api.delete(API_ENDPOINTS.BLOGS.SUBCATEGORY_DETAIL(id));
  },

  uploadBlogImage: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const token = getToken();
    const base = (getApiBaseUrl() || '').replace(/\/+$/, '');
    const res = await fetch(`${base}/api/upload/blog-image`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) throw new Error('Image upload failed');
    return res.json();
  },

  shareBlog: async (id: number): Promise<any> => {
    return api.post(`/api/blogs/${id}/share`, {});
  },
};
