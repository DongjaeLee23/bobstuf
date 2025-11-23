
'use client';

import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { Download } from 'lucide-react';

export default function ExportPage() {
  const { inventory, items, categories, locations } = useStore();

  const handleExport = async (format: 'csv' | 'excel' | 'json') => {
    const dataToExport = inventory.map(entry => {
      const item = items.find(i => i.id === entry.itemId);
      const category = categories.find(c => c.id === item?.categoryId);
      const location = locations.find(l => l.id === entry.locationId);

      return {
        item_name: item?.name ?? 'N/A',
        category_name: category?.name ?? 'N/A',
        location_name: location?.name ?? 'N/A',
        quantity: entry.quantity,
        min_quantity: item?.minQuantity ?? 0,
        max_quantity: item?.maxQuantity ?? 0,
        is_consumable: item?.isConsumable ? 'TRUE' : 'FALSE',
      };
    });

    if (format === 'json') {
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(dataToExport, null, 2)
      )}`;
      const link = document.createElement('a');
      link.href = jsonString;
      link.download = 'inventory.json';
      link.click();
      return;
    }

    const XLSX = await import('xlsx');
    const ws = XLSX.utils.json_to_sheet(dataToExport);

    if (format === 'csv') {
      const csvOutput = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'inventory.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    if (format === 'excel') {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
      XLSX.writeFile(wb, 'inventory.xlsx');
      return;
    }
  };

  return (
    <Layout>
      <div className="space-y-4">
        <h2 className="text-3xl font-bold tracking-tight">Export Inventory</h2>
        <Card>
            <CardHeader>
              <CardTitle>Export Data</CardTitle>
              <CardDescription>
                Download a complete snapshot of your inventory.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <Button variant="outline" onClick={() => handleExport('csv')}>
                <Download className="mr-2 h-4 w-4" />
                CSV
              </Button>
              <Button variant="outline" onClick={() => handleExport('excel')}>
                <Download className="mr-2 h-4 w-4" />
                Excel
              </Button>
              <Button variant="outline" onClick={() => handleExport('json')}>
                <Download className="mr-2 h-4 w-4" />
                JSON
              </Button>
            </CardContent>
          </Card>
      </div>
    </Layout>
  );
}
