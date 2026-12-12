import { AdminHeader } from '@/components/admin/AdminHeader';
import { GeographicChart } from '@/components/admin/GeographicChart';
import { StatCard } from '@/components/admin/StatCardv1';
import { MapPin, Globe, Users, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminPagesApi } from '@/services/adminPagesApi';
import { useHighPriorityAlerts } from '@/hooks/useHighPriorityAlerts';
import { formatFCFA } from '@/lib/adminFormat';
import type { GeographicData } from '@/types/orders';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function GeographyPage() {
  const alertCount = useHighPriorityAlerts();
  const { data: geo, isLoading, error } = useQuery({
    queryKey: ['admin-geographic'],
    queryFn: adminPagesApi.getGeographic,
  });
  const data: GeographicData = geo ?? { by_country: [], by_location: [] };
  const formatCurrency = formatFCFA;

  const totalOrders = data.by_country.reduce((sum, c) => sum + c.orders, 0);
  const totalRevenue = data.by_country.reduce((sum, c) => sum + c.revenue, 0);
  const totalCustomers = data.by_location.reduce((sum, l) => sum + l.customers, 0);
  const countriesCount = data.by_country.length;

  return (
    <div className="min-h-screen">
      <AdminHeader 
        title="Analyse géographique" 
        subtitle="Répartition de vos ventes par région"
        alertCount={alertCount}
      />

      <div className="p-6 space-y-6">
        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            Impossible de charger l'analyse géographique : {(error as Error).message}
          </div>
        )}
        {!isLoading && !error && data.by_country.length === 0 && (
          <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
            Aucune commande avec un pays de livraison renseigné pour l'instant.
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Pays actifs"
            value={countriesCount}
            icon={Globe}
            variant="primary"
          />
          <StatCard
            title="Commandes totales"
            value={totalOrders.toLocaleString('fr-FR')}
            icon={MapPin}
          />
          <StatCard
            title="Revenus totaux"
            value={formatCurrency(totalRevenue)}
            icon={TrendingUp}
            variant="success"
          />
          <StatCard
            title="Clients uniques"
            value={totalCustomers.toLocaleString('fr-FR')}
            icon={Users}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Geographic chart */}
          <GeographicChart data={data} />

          {/* Orders by country */}
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="text-lg font-semibold mb-6">Commandes par région</h3>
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
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(222, 47%, 8%)',
                      border: '1px solid hsl(217, 33%, 17%)',
                      borderRadius: '8px',
                      padding: '12px'
                    }}
                    formatter={(value: number) => [value, 'Commandes']}
                  />
                  <Bar 
                    dataKey="orders" 
                    fill="hsl(142, 76%, 36%)"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Country details table */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="text-lg font-semibold mb-6">Détails par Région</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-sm font-medium text-muted-foreground">Pays</th>
                  <th className="text-right p-3 text-sm font-medium text-muted-foreground">Commandes</th>
                  <th className="text-right p-3 text-sm font-medium text-muted-foreground">Revenus</th>
                  <th className="text-right p-3 text-sm font-medium text-muted-foreground">Panier moyen</th>
                  <th className="text-right p-3 text-sm font-medium text-muted-foreground">Part de marché</th>
                </tr>
              </thead>
              <tbody>
                {data.by_country.map((country) => {
                  const marketShare = totalRevenue ? (country.revenue / totalRevenue) * 100 : 0;
                  return (
                    <tr key={country.country} className="border-b border-border/50 hover:bg-muted/20">
                      <td className="p-3 font-medium">{country.country}</td>
                      <td className="p-3 text-right">{country.orders.toLocaleString('fr-FR')}</td>
                      <td className="p-3 text-right font-semibold text-success">
                        {formatCurrency(country.revenue)}
                      </td>
                      <td className="p-3 text-right">{formatCurrency(country.avg_order_value)}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${marketShare}%` }}
                            />
                          </div>
                          <span className="text-sm">{marketShare.toFixed(1)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
