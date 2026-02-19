import { History, Plus, Edit, Trash2, Send, Clock, XCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AuditLog } from '@/types/notification';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface AuditTrailTableProps {
  logs: AuditLog[];
}

const actionStyles: Record<string, { label: string; icon: React.ComponentType<any>; color: string }> = {
  created: { label: 'Créée', icon: Plus, color: 'text-success' },
  updated: { label: 'Modifiée', icon: Edit, color: 'text-info' },
  deleted: { label: 'Supprimée', icon: Trash2, color: 'text-destructive' },
  sent: { label: 'Envoyée', icon: Send, color: 'text-primary' },
  scheduled: { label: 'Programmée', icon: Clock, color: 'text-warning' },
  cancelled: { label: 'Annulée', icon: XCircle, color: 'text-muted-foreground' }
};

export function AuditTrailTable({ logs }: AuditTrailTableProps) {
  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <History className="h-5 w-5" />
          Journal d'Audit
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-96 overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Action</TableHead>
                <TableHead>Notification</TableHead>
                <TableHead>Par</TableHead>
                <TableHead>Détails</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => {
                const actionStyle = actionStyles[log.action];
                const ActionIcon = actionStyle.icon;

                return (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <ActionIcon className={`h-4 w-4 ${actionStyle.color}`} />
                        <Badge variant="outline" className={actionStyle.color}>
                          {actionStyle.label}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium truncate max-w-[150px]">{log.notificationTitle}</p>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{log.performedBy.name}</p>
                        <p className="text-xs text-muted-foreground">{log.performedBy.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                        {log.details}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs">
                        <p>{format(new Date(log.performedAt), 'dd MMM yyyy', { locale: fr })}</p>
                        <p className="text-muted-foreground">{format(new Date(log.performedAt), 'HH:mm:ss')}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                        {log.ipAddress || '-'}
                      </code>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}