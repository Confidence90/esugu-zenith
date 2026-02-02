// src/components/admin/ReviewStatsCards.tsx - VERSION CORRIGÉE
import { Star, MessageSquare, BadgeCheck, TrendingUp, Clock, ThumbsUp } from 'lucide-react';
import { ReviewStats } from '@/types/reviews';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ReviewStatsCardsProps {
  stats: ReviewStats;
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: { value: number; isPositive: boolean };
  variant?: 'default' | 'primary' | 'success' | 'warning';
}

function StatCard({ title, value, subtitle, icon: Icon, trend, variant = 'default' }: StatCardProps) {
  const variants = {
    default: 'bg-card',
    primary: 'bg-primary/5 border-primary/20',
    success: 'bg-success/5 border-success/20',
    warning: 'bg-warning/5 border-warning/20'
  };

  const iconVariants = {
    default: 'text-muted-foreground',
    primary: 'text-primary',
    success: 'text-success',
    warning: 'text-warning'
  };

  return (
    <Card className={cn('border h-full', variants[variant])}>
      <CardContent className="p-4 ">
        <div className="flex flex-col h-full">
          <div className="flex items-start justify-between ">
            <div className="space-y-1 "> {/* Ajouté min-w-0 pour gérer les overflow */}
              <p className="text-sm text-muted-foreground ">{title}</p> {/* line-clamp-1 */}
              <div className="flex items-baseline gap-2">
                <p className="text-2xl font-bold ">{value}</p> {/* Responsive text size et truncate */}
                {trend && (
                  <span className={cn(
                    'text-xs font-medium ', /* whitespace-nowrap */
                    trend.isPositive ? 'text-success' : 'text-destructive'
                  )}>
                    {trend.isPositive ? '+' : ''}{trend.value}%
                  </span>
                )}
              </div>
            </div>
            <div className={cn(
              'p-2 rounded-lg ', /* flex-shrink-0 et ml-2 */
              variant === 'default' ? 'bg-muted' : `bg-${variant}/10`
            )}>
              <Icon className={cn('h-5 w-5 ', iconVariants[variant])} /> {/* Responsive icon size */}
            </div>
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-auto line-clamp-2">{subtitle}</p> /* line-clamp-2 et mt-auto */
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ReviewStatsCards({ stats }: ReviewStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4"> {/* Gap réduit sur mobile */}
      <StatCard
        title="Total avis"
        value={stats.total_reviews.toLocaleString('fr-FR')}
        subtitle="Tous types confondus"
        icon={MessageSquare}
        variant="primary"
      />
      <StatCard
        title="Note moyenne"
        value={stats.average_rating.toFixed(1)}
        subtitle="Sur 5 étoiles"
        icon={Star}
        variant="warning"
      />
      <StatCard
        title="Achats vérifiés"
        value={`${stats.verified_percentage.toFixed(0)}%`}
        subtitle={`${stats.verified_purchases} avis`}
        icon={BadgeCheck}
        variant="success"
      />
      <StatCard
        title="Avis récents"
        value={stats.recent_reviews}
        subtitle="7 derniers jours"
        icon={TrendingUp}
      />
      <StatCard
        title="En attente réponse"
        value={stats.pending_replies}
        subtitle="Avis sans réponse"
        icon={Clock}
      />
      <StatCard
        title="Taux de réponse"
        value={`${stats.response_rate.toFixed(0)}%`}
        subtitle="Des vendeurs"
        icon={ThumbsUp}
      />
    </div>
  );
}