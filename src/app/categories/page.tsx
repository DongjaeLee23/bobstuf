import { CategoryTable } from '@/components/categories/category-table';
import { Layout } from '@/components/layout';

export default function CategoriesPage() {
  return (
    <Layout>
      <div className="flex-1 space-y-4">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Category Management</h2>
        </div>
        <CategoryTable />
      </div>
    </Layout>
  );
}
