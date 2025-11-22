import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Download } from 'lucide-react';

export default function SettingsPage() {
  return (
    <Layout>
      <div className="space-y-4">
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <div className="grid gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Export Data</CardTitle>
              <CardDescription>
                Download a complete snapshot of your inventory.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                CSV
              </Button>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Excel
              </Button>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                JSON
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
