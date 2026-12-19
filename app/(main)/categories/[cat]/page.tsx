import Container from '@/app/components/shared/Container';
import { getProductsByCategory } from '@/actions/quires/product.api';
import Shop from '../../shop/__components/Shop';
import { getAllCategories } from '@/actions/quires/categories.api';
import { highlightProductBySlug } from '@/actions/quires/highlighProduct.api';
import DataNotFound from '@/app/components/shared/DataNotFound';

interface Props {
  params: Promise<{ cat: string }>;
  searchParams: Promise<{
    searchTerm?: string;
    search?: string;
    filter?: string;
    sort?: string;
    page?: string;
    limit?: string;
    range?: string;
  }>;
}

export default async function page({ params, searchParams }: Props) {
  const { cat } = await params;
  const sp = await searchParams;
  const query = new URLSearchParams();
  query.set('main', cat);
  if (sp.searchTerm || sp.search) query.set('search', (sp.searchTerm || sp.search)!);
  if (sp.sort) query.set('sort', sp.sort);
  if (sp.page) query.set('page', sp.page);
  if (sp.limit) query.set('limit', sp.limit);
  if (sp.range) query.set('range', sp.range);
  if (sp.filter) query.set('filter', sp.filter);

  const category = await getProductsByCategory(query.toString());
  const { data: categoryData } = await getAllCategories();
  const { data: productData } = await highlightProductBySlug('69a6858120bda1bb3a8127b4');

  if (!category || !category.data || category.data.length === 0) {
    return <DataNotFound />;
  }

  return (
    <Container>
      <Shop products={category} categoryData={categoryData} productData={productData} />
    </Container>
  );
}
