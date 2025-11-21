import { LogTable } from '@/components/logs/log-table';
import { Layout } from '@/components/layout';

export default function LogsPage() {
  return (
    <Layout>
      <div className="flex-1 space-y-4">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Audit History</h2>
        </div>
        <LogTable />
      </div>
    </Layout>
  );
}
