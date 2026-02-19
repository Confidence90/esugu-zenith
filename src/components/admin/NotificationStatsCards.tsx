import { Bell, Send, Clock, FileText, Eye, MousePointer } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { NotificationStats } from '@/types/notification';

interface NotificationStatsCardsProps {
  stats: {
    totalNotifications: number;
    sentToday: number;
    scheduledCount: number;
    draftCount: number;
    averageReadRate: number;
    averageClickRate: number;
  };
}

// Dans NotificationTypeChart.tsx
interface NotificationTypeChartProps {
  data: {
    info: number;
    warning: number;
    success: number;
    error: number;
    promotion: number;
    system: number;
    order: number;
    payment: number;
    user: number;
    support: number;
  };
}
export function NotificationStatsCards({ stats }: NotificationStatsCardsProps) {
  const cards = [
    {
      title: 'Total Notifications',
      value: stats.totalNotifications,
      icon: Bell,
      color: 'text-primary',
      bgColor: 'bg-primary/10'
    },
    {
      title: 'Envoyées Aujourd\'hui',
      value: stats.sentToday,
      icon: Send,
      color: 'text-success',
      bgColor: 'bg-success/10'
    },
    {
      title: 'Programmées',
      value: stats.scheduledCount,
      icon: Clock,
      color: 'text-warning',
      bgColor: 'bg-warning/10'
    },
    {
      title: 'Brouillons',
      value: stats.draftCount,
      icon: FileText,
      color: 'text-muted-foreground',
      bgColor: 'bg-muted'
    },
    {
      title: 'Taux de Lecture',
      value: `${stats.averageReadRate}%`,
      icon: Eye,
      color: 'text-info',
      bgColor: 'bg-info/10'
    },
    {
      title: 'Taux de Clic',
      value: `${stats.averageClickRate}%`,
      icon: MousePointer,
      color: 'text-accent-foreground',
      bgColor: 'bg-accent'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card) => (
        <Card key={card.title} className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.title}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}