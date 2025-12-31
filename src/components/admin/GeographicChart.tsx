import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MapPin } from 'lucide-react';
import { GeographicData } from '@/types/orders';

interface GeographicChartProps {
  data: GeographicData;
}

export function GeographicChart({ data }: GeographicChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const countryFlags: Record<string, string> = {
    'France': '🇫🇷',
    'Belgique': '🇧🇪',
    'Suisse': '🇨🇭',
    'Canada': '🇨🇦',
    'Luxembourg': '🇱🇺',
    'Maroc': '🇲🇦'
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <MapPin className="h-5 w-5 text-info" />
          Répartition géographique
        </h3>
        <p className="text-sm text-muted-foreground">Revenus par régions</p>
      </div>
      
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={data.by_country} 
            layout="vertical"
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 17%)" horizontal={false} />
            <XAxis 
              type="number"
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k€`}
              stroke="hsl(215, 20%, 55%)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              type="category"
              dataKey="country"
              stroke="hsl(215, 20%, 55%)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              width={80}
              tickFormatter={(value) => `${countryFlags[value] || '🌍'} ${value}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(222, 47%, 8%)',
                border: '1px solid hsl(217, 33%, 17%)',
                borderRadius: '8px',
                padding: '12px'
              }}
              formatter={(value: number, name: string) => {
                if (name === 'revenue') return [formatCurrency(value), 'Revenus'];
                return [value, name];
              }}
              labelFormatter={(label) => `${countryFlags[label] || ''} ${label}`}
            />
            <Bar 
              dataKey="revenue" 
              fill="hsl(199, 89%, 48%)"
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top locations */}
      <div className="mt-6 pt-6 border-t border-border">
        <h4 className="text-sm font-semibold mb-3">Top villes</h4>
        <div className="grid grid-cols-2 gap-3">
          {data.by_location.slice(0, 4).map((location) => (
            <div 
              key={location.location}
              className="flex items-center justify-between rounded-lg bg-muted/30 p-3"
            >
              <span className="text-sm font-medium">{location.location}</span>
              <span className="text-sm text-muted-foreground">
                {location.customers} clients
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
