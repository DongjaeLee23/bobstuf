
'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { toast } from '@/hooks/use-toast';
import { parseISO, format } from 'date-fns';

// This component safely renders a timestamp on the client to avoid hydration errors.
const LogTimestamp = ({ timestamp }: { timestamp: string }) => {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    // This effect runs only on the client, after the initial render.
    setFormattedDate(format(parseISO(timestamp), "MMM d, yyyy 'at' h:mm a"));
  }, [timestamp]);

  if (!formattedDate) {
    // Render nothing on the server and during the initial client render.
    return null;
  }

  return <>{formattedDate}</>;
};

export function LogTable() {
  const { logs, undoLogAction } = useStore();
  const [undoneLogs, setUndoneLogs] = useState<Set<string>>(new Set());

  const handleUndo = (logId: string) => {
    try {
      undoLogAction(logId);
      setUndoneLogs(prev => new Set(prev).add(logId));
      toast({
        title: 'Action Undone',
        description: 'The inventory state has been reverted.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Undo Failed',
        description: error.message || 'Could not undo the action.',
      });
    }
  };

  const isActionUndoable = (action: string) => {
    return ['ADD', 'MOVE', 'DISCARD'].includes(action);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>A log of all inventory changes made by users.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Action</TableHead>
              <TableHead>Details</TableHead>
              <TableHead className="hidden md:table-cell">User</TableHead>
              <TableHead className="hidden md:table-cell">Date</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>
                  <Badge variant="outline">{log.action}</Badge>
                </TableCell>
                <TableCell className="font-medium">{log.details}</TableCell>
                <TableCell className="hidden md:table-cell">{log.user}</TableCell>
                <TableCell className="hidden md:table-cell">
                   <LogTimestamp timestamp={log.timestamp} />
                </TableCell>
                <TableCell className="text-right">
                  {isActionUndoable(log.action) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUndo(log.id)}
                      disabled={undoneLogs.has(log.id)}
                    >
                      Undo
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
