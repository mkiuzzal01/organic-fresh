import { getDemoDb } from './demo-db';
import type { DemoDatabase, DemoProductRecord, DemoSectionRecord } from './demo-seed';
import type { IProduct, ISection } from '@/app/redux/types/THighlighted';
import type { ShopProduct } from '@/app/redux/types/TShop';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toShopProduct(p: DemoProductRecord): ShopProduct {
  return {
    _id: p._id,
    name: p.name,
    code: p.code,
    slug: p.slug,
    reviews: p.reviews,
    price: p.price,
    thumbnail: p.thumbnail,
    discount_price: p.discount_price,
    rating: p.rating,
    category: p.category,
    reviewCount: p.reviewCount,
    subCategory: p.subCategory,
    mainCategory: p.mainCategory,
  };
}

function toHighlightedProduct(p: DemoProductRecord, db: DemoDatabase): IProduct {
  const cat = db.categories.find(
    (c) => c.slug === p.mainCategorySlug || c.name.toLowerCase() === p.mainCategory.toLowerCase()
  );
  const catRef = {
    _id: cat?._id || p.mainCategorySlug,
    name: cat?.name || p.mainCategory,
    slug: cat?.slug || p.mainCategorySlug,
    id: cat?._id || p.mainCategorySlug,
  };
  return {
    _id: p._id,
    id: p.id,
    name: p.name,
    code: p.code,
    slug: p.slug,
    mainCategory: catRef,
    category: catRef,
    price: p.price,
    short_description: p.short_description,
    thumbnail: p.thumbnail,
    images: p.images,
    discount_price: p.discount_price,
    total_reviews: p.total_reviews,
    is_stockout: p.is_stockout,
  };
}

export function hydrateSection(section: DemoSectionRecord, db: DemoDatabase): ISection {
  const products = section.productIds
    .map((id) => db.products.find((p) => !p.isDeleted && p.is_active && p._id === id))
    .filter((p): p is DemoProductRecord => Boolean(p))
    .map((p) => toHighlightedProduct(p, db));

  return {
    _id: section._id,
    title: section.title,
    subTitle: section.subTitle,
    description: section.description,
    products,
    status: section.status,
    type: section.type,
    style: section.style,
    row: section.row,
    createdAt: section.createdAt,
    updatedAt: section.updatedAt,
  };
}

function filterAndSortProducts(
  items: DemoProductRecord[],
  searchParams: URLSearchParams
) {
  const search = (searchParams.get('search') || searchParams.get('searchTerm') || '')
    .trim()
    .toLowerCase();
  const sort = searchParams.get('sort') || '';
  const filterRaw = searchParams.get('filter') || '';
  const rangeParam = searchParams.get('range');
  const mainParam = (searchParams.get('main') || searchParams.get('category') || '')
    .trim()
    .toLowerCase();

  let filtered = items.filter((p) => !p.isDeleted && p.is_active);

  if (mainParam) {
    filtered = filtered.filter(
      (p) =>
        p.mainCategorySlug.toLowerCase() === mainParam ||
        p.mainCategory.toLowerCase() === mainParam ||
        p.category.toLowerCase() === mainParam
    );
  }

  if (search) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.mainCategory.toLowerCase().includes(search) ||
        p.short_description.toLowerCase().includes(search) ||
        p.tags.some((t) => t.toLowerCase().includes(search))
    );
  }

  let minPrice = 0;
  let maxPrice = Infinity;

  if (filterRaw) {
    try {
      const parsed = JSON.parse(filterRaw) as {
        priceRange?: { min?: number; max?: number };
      };
      if (typeof parsed?.priceRange?.min === 'number') minPrice = parsed.priceRange.min;
      if (typeof parsed?.priceRange?.max === 'number' && parsed.priceRange.max > 0) {
        maxPrice = parsed.priceRange.max;
      }
    } catch {
      // Ignore malformed filter JSON
    }
  } else if (rangeParam && Number(rangeParam) > 0) {
    maxPrice = Number(rangeParam);
  }

  filtered = filtered.filter((p) => p.price >= minPrice && p.price <= maxPrice);

  switch (sort) {
    case 'newest':
      filtered = [...filtered].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    case 'oldest':
      filtered = [...filtered].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      break;
    case 'name':
      filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'price-asc':
      filtered = [...filtered].sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      filtered = [...filtered].sort((a, b) => b.price - a.price);
      break;
    default:
      filtered = [...filtered].sort((a, b) => b.total_sale - a.total_sale);
      break;
  }

  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.max(1, Number(searchParams.get('limit') || 12));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const paged = filtered.slice(start, start + limit).map(toShopProduct);

  const allPrices = items.filter((p) => !p.isDeleted).map((p) => p.price);
  const absMin = allPrices.length ? Math.min(...allPrices) : 0;
  const absMax = allPrices.length ? Math.max(...allPrices) : 1000;

  return {
    data: paged,
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
    filterOptions: {
      priceRange: { min: absMin, max: absMax },
      variants: {},
    },
  };
}

export function queryShopProducts(searchParams: URLSearchParams) {
  const db = getDemoDb();
  const payload = filterAndSortProducts(db.products, searchParams);
  return {
    success: true,
    message: 'Products retrieved successfully',
    data: payload,
  };
}

export function queryCategoryProducts(searchParams: URLSearchParams) {
  const db = getDemoDb();
  const payload = filterAndSortProducts(db.products, searchParams);
  return {
    success: true,
    message: 'Category products retrieved successfully',
    ...payload,
  };
}

export function queryProductBySlug(slug: string) {
  const db = getDemoDb();
  const product = db.products.find(
    (p) => !p.isDeleted && (p.slug === slug || p._id === slug)
  );
  if (!product) {
    return {
      success: false,
      message: 'Product not found',
      data: null,
    };
  }

  const relatedProducts = db.products
    .filter(
      (p) =>
        !p.isDeleted &&
        p._id !== product._id &&
        (p.mainCategorySlug === product.mainCategorySlug || p.is_featured)
    )
    .slice(0, 6)
    .map((p) => toHighlightedProduct(p, db));

  return {
    success: true,
    message: 'Product details retrieved successfully',
    data: {
      product,
      relatedProducts,
    },
  };
}

export function queryProductById(id: string) {
  const db = getDemoDb();
  const product = db.products.find((p) => !p.isDeleted && (p._id === id || p.id === id));
  return {
    success: Boolean(product),
    message: product ? 'Product retrieved successfully' : 'Product not found',
    data: product ?? null,
  };
}

export function queryCategories(searchParams: URLSearchParams) {
  const db = getDemoDb();
  const search = (searchParams.get('search') || searchParams.get('searchTerm') || '')
    .trim()
    .toLowerCase();

  const sorted = [...db.categories]
    .filter((c) => !search || c.name.toLowerCase().includes(search))
    .sort((a, b) => a.serial - b.serial);

  return {
    success: true,
    message: 'Categories retrieved successfully',
    data: sorted,
  };
}

export function queryCategoryBySlug(slug: string) {
  const db = getDemoDb();
  const category = db.categories.find((c) => c.slug === slug || c._id === slug);
  return {
    success: Boolean(category),
    message: category ? 'Category retrieved successfully' : 'Category not found',
    data: category ?? null,
  };
}

export function querySections() {
  const db = getDemoDb();
  const sections = db.sections
    .filter((s) => s.status === 'active')
    .map((s) => hydrateSection(s, db));

  return {
    success: true,
    message: 'Sections retrieved successfully',
    meta: {
      page: 1,
      limit: sections.length,
      total: sections.length,
      totalPage: 1,
    },
    data: sections,
  };
}

export function querySectionByIdOrSlug(idOrSlug: string) {
  const db = getDemoDb();
  const found =
    db.sections.find((s) => s._id === idOrSlug) ||
    db.sections.find((s) => slugify(`${s.title} ${s.subTitle}`) === idOrSlug);

  return {
    success: Boolean(found),
    message: found ? 'Section retrieved successfully' : 'Section not found',
    data: found ? hydrateSection(found, db) : null,
  };
}

export function queryBlogs(searchParams: URLSearchParams) {
  const db = getDemoDb();
  const search = (searchParams.get('search') || searchParams.get('searchTerm') || '')
    .trim()
    .toLowerCase();
  const sort = searchParams.get('sort') || '-createdAt';

  let list = [...db.blogs];
  if (search) {
    list = list.filter(
      (b) =>
        b.title.toLowerCase().includes(search) ||
        b.description.toLowerCase().includes(search) ||
        b.category.toLowerCase().includes(search)
    );
  }

  if (sort === 'oldest') {
    list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  } else if (sort === 'name') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.max(1, Number(searchParams.get('limit') || 10));
  const total = list.length;
  const totalPage = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const data = list.slice(start, start + limit);

  return {
    success: true,
    message: 'Blogs retrieved successfully',
    meta: {
      page,
      limit,
      total,
      totalPage,
    },
    data,
  };
}

export function queryBlogBySlug(slug: string) {
  const db = getDemoDb();
  const blog = db.blogs.find((b) => b.slug === slug || b._id === slug);
  return {
    success: Boolean(blog),
    message: blog ? 'Blog retrieved successfully' : 'Blog not found',
    data: blog ?? null,
  };
}

/** Dispatch internal GET paths used by Server Components (avoids loopback HTTP during build). */
export function dispatchInternalGet(pathWithQuery: string): unknown {
  const [pathname, queryStr = ''] = pathWithQuery.split('?');
  const params = new URLSearchParams(queryStr);

  if (pathname === '/category/main') return queryCategories(params);
  if (pathname === '/category/products') return queryCategoryProducts(params);
  if (pathname.startsWith('/category/')) {
    return queryCategoryBySlug(pathname.replace('/category/', ''));
  }

  if (pathname === '/product/shop') return queryShopProducts(params);
  if (pathname.startsWith('/product/details/')) {
    return queryProductBySlug(pathname.replace('/product/details/', ''));
  }
  if (pathname.startsWith('/product/')) {
    return queryProductById(pathname.replace('/product/', ''));
  }

  if (pathname === '/section/all') return querySections();
  if (pathname.startsWith('/section/')) {
    return querySectionByIdOrSlug(pathname.replace('/section/', ''));
  }

  if (pathname === '/blog/all') return queryBlogs(params);
  if (pathname.startsWith('/blog/')) {
    return queryBlogBySlug(pathname.replace('/blog/', ''));
  }

  throw {
    status: 404,
    message: `Demo API route not found: ${pathname}`,
    data: null,
  };
}
