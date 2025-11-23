
'use client';

import { useState, useEffect } from 'react';
import type { ActionLog } from '@/lib/definitions';
import { format, parseISO } from 'date-fns';
import { Undo2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useStore } from '@/lib/store';

// Client-side only timestamp formatting component
function LogTimestamp({ timestamp }: { timestamp: string }) {
  const [formattedTimestamp, setFormattedTimestamp] = useState('');

  useEffect(() => {
    // This code runs only on the client, after hydration
    setFormattedTimestamp(format(parseISO(timestamp), "MMM d, yyyy 'at' h:mm a"));
  }, [timestamp]);

  // Render placeholder on server and initial client render
  if (!formattedTimestamp) {
    return <span className="text-muted-foreground">Loading...</span>;
  }

  return <span className="font-medium text-muted-foreground">{formattedTimestamp}</span>;
}


export function LogTable() {
  const { logs: allLogs } = useStore();
  const [logs, setLogs] = useState<ActionLog[]>(allLogs);

  const handleUndo = (logId: string) => {
    // In a real app, this would trigger a server action to revert the change.
    // Here, we just filter it from the local state to simulate.
    setLogs(prev => prev.filter(log => log.id !== logId));
    toast({
      title: 'Action Undone',
      description: 'The selected log entry has been reverted.',
    });
  };

  const getActionBadge = (action: ActionLog['action']) => {
    switch(action) {
      case 'ADD': return <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">Add</Badge>;
      case 'MOVE': return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200">Move</Badge>;
      case 'DISCARD': return <Badge variant="destructive">Discard</Badge>;
      case 'CREATE_ITEM': return <Badge variant="secondary">Create Item</Badge>;
      case 'EDIT_ITEM': return <Badge variant="secondary">Edit Item</Badge>;
      case 'SESSION': return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200 border-purple-200">Session</Badge>;
      default: return <Badge variant="outline">{action}</Badge>;
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Action Logs</CardTitle>
        <CardDescription>A complete history of all inventory operations.</CardDescription>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length > 0 ? logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <LogTimestamp timestamp={log.timestamp} />
                  </TableCell>
                  <TableCell>{getActionBadge(log.action)}</TableCell>
                  <TableCell>{log.details}</TableCell>
                  <TableCell className="text-right">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => handleUndo(log.id)} disabled={log.action === 'SESSION'}>
                          <Undo2 className="h-4 w-4" />
                          <span className="sr-only">Undo</span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{log.action !== 'SESSION' ? 'Undo this action' : 'Session summaries cannot be undone'}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        No log entries found.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
