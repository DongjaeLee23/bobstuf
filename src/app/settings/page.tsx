import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Upload, FileUp } from 'lucide-react';

export default function SettingsPage() {
  return (
    <Layout>
      <div className="space-y-4">
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <div className="grid gap-8 md:grid-cols-2">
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
          <Card>
            <CardHeader>
              <CardTitle>Import Data</CardTitle>
              <CardDescription>
                Bulk upload or update items from a predefined template.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-muted-foreground/30 p-8 text-center">
                <FileUp className="h-12 w-12 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Drag & drop your file here or</p>
                <Button>
                  <Upload className="mr-2 h-4 w-4" />
                  Select File
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  Use the provided CSV, Excel, or JSON template.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
