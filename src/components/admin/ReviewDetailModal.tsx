//src/components/admin/ReviewDetailModal.tsx
import { Star, ThumbsUp, ThumbsDown, BadgeCheck, MessageSquare, Calendar, User, Mail, Clock } from 'lucide-react';
import { Review } from '@/types/reviews';
import { reviewTypeLabels, reviewTypeColors } from '@/lib/labels';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface ReviewDetailModalProps {
  review: Review | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function StarRating({ rating, size = 'default' }: { rating: number; size?: 'default' | 'large' }) {
  const starSize = size === 'large' ? 'h-6 w-6' : 'h-4 w-4';
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            starSize,
            star <= rating ? 'fill-warning text-warning' : 'text-muted-foreground/30'
          )}
        />
      ))}
    </div>
  );
}

export function ReviewDetailModal({ review, open, onOpenChange }: ReviewDetailModalProps) {
  if (!review) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const helpfulPercentage = review.helpful_count + review.not_helpful_count > 0
    ? Math.round((review.helpful_count / (review.helpful_count + review.not_helpful_count)) * 100)
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Détails de l'avis #{review.id}
            {review.is_hidden && (
              <Badge variant="destructive">Masqué</Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Rating and Type */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <StarRating rating={review.rating} size="large" />
              <span className="text-2xl font-bold">{review.rating}/5</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge 
                variant="outline" 
                className={cn('text-sm', reviewTypeColors[review.review_type])}
              >
                {reviewTypeLabels[review.review_type]}
              </Badge>
              {review.is_verified_purchase && (
                <Badge variant="outline" className="gap-1 bg-success/10 text-success border-success/30">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Achat vérifié
                </Badge>
              )}
            </div>
          </div>

          <Separator />

          {/* Users Info */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <User className="h-4 w-4" />
                Auteur de l'avis
              </h4>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">
                  {review.reviewer_details?.first_name} {review.reviewer_details?.last_name}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {review.reviewer_details?.email}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <User className="h-4 w-4" />
                Destinataire
              </h4>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">
                  {review.reviewed_details?.first_name} {review.reviewed_details?.last_name}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {review.reviewed_details?.email}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Comment */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Commentaire</h4>
            <div className="p-4 rounded-lg bg-muted/50">
              <p className="text-sm leading-relaxed">{review.comment}</p>
              {review.is_edited && (
                <p className="text-xs text-muted-foreground mt-2">
                  (Modifié le {review.edit_date ? formatDate(review.edit_date) : 'date inconnue'})
                </p>
              )}
            </div>
          </div>

          {/* Seller Reply */}
          {review.seller_reply && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Réponse du vendeur
              </h4>
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-sm leading-relaxed">{review.seller_reply}</p>
                {review.reply_date && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Répondu le {formatDate(review.reply_date)}
                  </p>
                )}
              </div>
            </div>
          )}

          <Separator />

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="flex items-center justify-center gap-2 mb-1">
                <ThumbsUp className="h-4 w-4 text-success" />
                <span className="text-lg font-bold">{review.helpful_count}</span>
              </div>
              <p className="text-xs text-muted-foreground">Utiles</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="flex items-center justify-center gap-2 mb-1">
                <ThumbsDown className="h-4 w-4 text-destructive" />
                <span className="text-lg font-bold">{review.not_helpful_count}</span>
              </div>
              <p className="text-xs text-muted-foreground">Pas utiles</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <span className="text-lg font-bold">{helpfulPercentage}%</span>
              <p className="text-xs text-muted-foreground">Score d'utilité</p>
            </div>
          </div>

          {/* Dates */}
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Créé le {formatDate(review.created_at)}
            </div>
            {review.is_hidden && review.hidden_reason && (
              <div className="text-destructive">
                Raison: {review.hidden_reason}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}