
'use client';

import { useState, useEffect } from 'react';
import type { ActionLog } from '@/lib/definitions';
import { format, parseISO } from 'date-fns';
import { Undo2, Trash2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useStore } from '@/lib/store';

function LogTimestamp({ timestamp }: { timestamp: string }) {
  const [formattedTimestamp, setFormattedTimestamp] = useState('');

  useEffect(() => {
    // This code runs only on the client, after hydration
    setFormattedTimestamp(format(parseISO(timestamp), "MMM d, yyyy 'at' h:mm a"));
  }, [timestamp]);

  // Render a placeholder on the server and during initial client render
  if (!formattedTimestamp) {
    return null;
  }

  return <>{formattedTimestamp}</>;
}


export function LogTable() {
  const { logs: allLogs, clearLogs } = useStore();
  const [logs, setLogs] = useState<ActionLog[]>(allLogs);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 15;

  const paginatedLogs = allLogs.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const totalPages = Math.ceil(allLogs.length / ITEMS_PER_PAGE);

  const handleUndo = (logId: string) => {
    // In a real app, this would trigger a server action to revert the change.
    // Here, we just filter it from the local state to simulate.
    setLogs(prev => prev.filter(log => log.id !== logId));
    toast({
      title: 'Action Undone',
      description: 'The selected log entry has been reverted.',
    });
  };

  const handleClearHistory = () => {
    clearLogs();
    toast({
        title: 'History Cleared',
        description: 'All log entries have been permanently deleted.',
        variant: 'destructive',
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
        <div className="flex justify-between items-start">
            <div>
                <CardTitle>Action Logs</CardTitle>
                <CardDescription>A complete history of all inventory operations.</CardDescription>
            </div>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={allLogs.length === 0}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Clear All History
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete all {allLogs.length} log entries.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleClearHistory} className="bg-destructive hover:bg-destructive/90">
                            Delete History
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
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
              {paginatedLogs.length > 0 ? paginatedLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium text-muted-foreground">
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
      {totalPages > 1 && (
        <CardFooter className="flex items-center justify-between pt-4">
            <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
            </span>
            <div className="flex gap-2">
                <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                >
                    Previous
                </Button>
                <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                >
                    Next
                </Button>
            </div>
        </CardFooter>
      )}
    </Card>
  );
}
