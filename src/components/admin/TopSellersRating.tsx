
import { Star, TrendingUp } from 'lucide-react';
import { TopSeller } from '@/types/reviews';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface TopSellersRatingProps {
  sellers: TopSeller[];
}

export function TopSellersRating({ sellers }: TopSellersRatingProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Top vendeurs par note
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sellers.map((seller, index) => (
            <div key={seller.id} className="flex items-center gap-3">
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-bold">
                {index + 1}
              </div>
              <Avatar className="h-10 w-10">
                <AvatarImage src={seller.avatar} />
                <AvatarFallback className="bg-primary/10 text-primary font-medium">
                  {seller.shop_name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{seller.shop_name}</p>
                <p className="text-xs text-muted-foreground">
                  {seller.total_reviews} avis
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-warning text-warning" />
                <span className="font-bold">{seller.average_rating.toFixed(1)}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}