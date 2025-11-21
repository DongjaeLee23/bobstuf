import { ItemTable } from '@/components/items/item-table';
import { Layout } from '@/components/layout';

export default function ItemsPage() {
  return (
    <Layout>
      <div className="flex-1 space-y-4">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Item Management</h2>
        </div>
        <ItemTable />
      </div>
    </Layout>
  );
}
