import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function SessionPage() {
  return (
    <Layout>
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Inventory Session</h2>
      </div>
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-4 text-center">
          <FileText className="h-16 w-16 text-muted-foreground" />
          <h3 className="text-2xl font-bold tracking-tight">Start a New Inventory Session</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Use this mode for a full inventory sweep. You can quickly edit quantities for each item by location and track any discrepancies. When you're done, save the session to generate a summary of all changes.
          </p>
          <Button className="mt-4">Start New Session</Button>
        </div>
      </div>
    </Layout>
  );
}
