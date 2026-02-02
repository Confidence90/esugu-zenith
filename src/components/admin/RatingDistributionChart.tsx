//src/components/admin/RatingDistributionChart.tsx
import { Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface RatingDistributionChartProps {
  distribution: Record<number, number>;
}

export function RatingDistributionChart({ distribution }: RatingDistributionChartProps) {
  const total = Object.values(distribution).reduce((sum, count) => sum + count, 0);
  
  const ratings = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: distribution[rating] || 0,
    percentage: total > 0 ? ((distribution[rating] || 0) / total) * 100 : 0
  }));

  const getProgressColor = (rating: number) => {
    if (rating >= 4) return 'bg-success';
    if (rating === 3) return 'bg-warning';
    return 'bg-destructive';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Distribution des notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {ratings.map(({ rating, count, percentage }) => (
          <div key={rating} className="flex items-center gap-3">
            <div className="flex items-center gap-1 w-16">
              <span className="text-sm font-medium">{rating}</span>
              <Star className="h-4 w-4 fill-warning text-warning" />
            </div>
            <div className="flex-1">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all ${getProgressColor(rating)}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
            <div className="w-20 text-right">
              <span className="text-sm text-muted-foreground">
                {count} ({percentage.toFixed(0)}%)
              </span>
            </div>
          </div>
        ))}
        <div className="pt-2 border-t">
          <p className="text-sm text-muted-foreground text-center">
            Total: <span className="font-medium text-foreground">{total.toLocaleString('fr-FR')}</span> avis
          </p>
        </div>
      </CardContent>
    </Card>
  );
}