// src/components/admin/NotificationTypeChart.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { PieChartIcon } from 'lucide-react';
import { NotificationType } from '@/types/notification';

interface NotificationTypeChartProps {
  data: Record<NotificationType, number>;
}

const typeConfig: Record<string, { label: string; color: string }> = {
  info: { label: 'Info', color: '#3b82f6' }, // blue-500
  warning: { label: 'Avertissement', color: '#f59e0b' }, // amber-500
  success: { label: 'Succès', color: '#10b981' }, // emerald-500
  error: { label: 'Erreur', color: '#ef4444' }, // red-500
  promotion: { label: 'Promotion', color: '#8b5cf6' }, // violet-500
  system: { label: 'Système', color: '#6b7280' }, // gray-500
  order: { label: 'Commande', color: '#0ea5e9' }, // sky-500
  payment: { label: 'Paiement', color: '#22c55e' }, // green-500
  user: { label: 'Utilisateur', color: '#a855f7' }, // purple-500
  support: { label: 'Support', color: '#f97316' }, // orange-500
  message: { label: 'Message', color: '#06b6d4' }, // cyan-500
  event: { label: 'Événement', color: '#ec4899' }, // pink-500
  listing: { label: 'Annonce', color: '#eab308' } // yellow-500
};

export function NotificationTypeChart({ data }: NotificationTypeChartProps) {
  const chartData = Object.entries(data)
    .filter(([_, value]) => value > 0)
    .map(([type, value]) => ({
      name: typeConfig[type]?.label || type,
      value,
      color: typeConfig[type]?.color || '#6b7280'
    }));

  if (chartData.length === 0) {
    return (
      <Card className="border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <PieChartIcon className="h-5 w-5" />
            Par Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            Aucune donnée disponible
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <PieChartIcon className="h-5 w-5" />
          Distribution par Type
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                formatter={(value) => [`${value} notifications`, 'Quantité']}
              />
              <Legend 
                layout="vertical" 
                align="right" 
                verticalAlign="middle"
                formatter={(value) => <span className="text-sm">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}