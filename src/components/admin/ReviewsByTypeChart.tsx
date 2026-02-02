// src/components/admin/ReviewsByTypeChart.tsx - VERSION CORRIGÉE
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ReviewsByType } from '@/types/reviews';
import { reviewTypeLabels } from '@/lib/mock-reviews';

interface ReviewsByTypeChartProps {
  data: ReviewsByType;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))', 'hsl(var(--info))'];

export function ReviewsByTypeChart({ data }: ReviewsByTypeChartProps) {
  // Transformez l'objet en tableau pour le graphique
  const chartData = [
    {
      name: reviewTypeLabels.product,
      value: data.product.count,
      rating: data.product.average_rating,
      color: COLORS[0]
    },
    {
      name: reviewTypeLabels.seller,
      value: data.seller.count,
      rating: data.seller.average_rating,
      color: COLORS[1]
    },
    {
      name: reviewTypeLabels.buyer,
      value: data.buyer.count,
      rating: data.buyer.average_rating,
      color: COLORS[2]
    },
    {
      name: reviewTypeLabels.platform,
      value: data.platform.count,
      rating: data.platform.average_rating,
      color: COLORS[3]
    }
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p className="text-sm text-muted-foreground">{data.value} avis</p>
          <p className="text-sm text-muted-foreground">Note moy: {data.rating.toFixed(1)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Répartition par type</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                formatter={(value: string) => (
                  <span className="text-sm text-foreground">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {chartData.map((item, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-muted-foreground">{item.name}:</span>
              <span className="font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}