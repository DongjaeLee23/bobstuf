
'use client';

import { useState } from 'react';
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
import { format, parseISO } from 'date-fns';
import { Undo2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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

  const sortedLogs = [...logs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>A log of all inventory changes made by users.</CardDescription>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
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
              {sortedLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <Badge variant="outline">{log.action}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{log.details}</TableCell>
                  <TableCell className="hidden md:table-cell">{log.user}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {format(parseISO(log.timestamp), "MMM d, yyyy 'at' h:mm a")}
                  </TableCell>
                  <TableCell className="text-right">
                    {isActionUndoable(log.action) && (
                       <Tooltip>
                        <TooltipTrigger asChild>
                           <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleUndo(log.id)}
                            disabled={undoneLogs.has(log.id)}
                            className="h-8 w-8"
                            aria-label={`Undo action: ${log.details}`}
                          >
                            <Undo2 className="h-4 w-4" />
                            <span className="sr-only">Undo</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Undo</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
