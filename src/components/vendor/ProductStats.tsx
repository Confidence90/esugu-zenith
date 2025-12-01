// src/components/vendor/ProductStats.tsx - CRÉEZ CE FICHIER
import { Card, CardContent } from "@/components/ui/card";
import { Package, TrendingUp, DollarSign, AlertCircle } from "lucide-react";
import type { VendorProduct } from "@/types/vendor";

interface ProductStatsProps {
  products: VendorProduct[];
}

export function ProductStats({ products }: ProductStatsProps) {
  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.status === 'active').length;
  const outOfStockProducts = products.filter(p => p.status === 'out_of_stock').length;
  const totalRevenue = products.reduce((sum, product) => 
    sum + (product.price * product.quantity_sold), 0
  );

  const stats = [
    {
      title: "Total produits",
      value: totalProducts,
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-100"
    },
    {
      title: "Produits actifs",
      value: activeProducts,
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100"
    },
    {
      title: "En rupture",
      value: outOfStockProducts,
      icon: AlertCircle,
      color: "text-red-600",
      bgColor: "bg-red-100"
    },
    {
      title: "Revenus totaux",
      value: `${totalRevenue.toLocaleString()} XOF`,
      icon: DollarSign,
      color: "text-purple-600",
      bgColor: "bg-purple-100"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index} className="shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {stat.value}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}