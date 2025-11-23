
'use client';

import { useState } from 'react';
import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { SessionView } from '@/components/session/session-view';

export default function SessionPage() {
  const [sessionActive, setSessionActive] = useState(false);

  if (sessionActive) {
    return (
      <Layout>
        <div className="flex-1 space-y-4">
            <SessionView onFinishSession={() => setSessionActive(false)} />
        </div>
      </Layout>
    );
  }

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
          <Button className="mt-4" onClick={() => setSessionActive(true)}>
            Start New Session
          </Button>
        </div>
      </div>
    </Layout>
  );
}
