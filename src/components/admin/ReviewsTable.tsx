
import { useState } from 'react';
import { Star, ThumbsUp, ThumbsDown, MessageSquare, Eye, EyeOff, Trash2, MoreHorizontal, BadgeCheck, Clock } from 'lucide-react';
import { Review, ModerationAction } from '@/types/reviews';
import { reviewTypeLabels, reviewTypeColors } from '@/lib/mock-reviews';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface ReviewsTableProps {
  reviews: Review[];
  selectedReviews: number[];
  onSelectReview: (id: number) => void;
  onSelectAll: () => void;
  onModerate: (id: number, action: ModerationAction, reason?: string) => void;
  onViewDetails: (review: Review) => void;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            'h-4 w-4',
            star <= rating ? 'fill-warning text-warning' : 'text-muted-foreground/30'
          )}
        />
      ))}
    </div>
  );
}

export function ReviewsTable({
  reviews,
  selectedReviews,
  onSelectReview,
  onSelectAll,
  onModerate,
  onViewDetails
}: ReviewsTableProps) {
  const [moderationDialog, setModerationDialog] = useState<{
    open: boolean;
    reviewId: number;
    action: ModerationAction;
  }>({ open: false, reviewId: 0, action: 'hide' });
  const [moderationReason, setModerationReason] = useState('');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getUserDetails = (review: Review) => {
    const isReviewerObject = typeof review.reviewer === 'object';
    const isReviewedObject = typeof review.reviewed === 'object';
    return {
      reviewer: {
        first_name: isReviewerObject 
          ? (review.reviewer as any).first_name 
          : review.reviewer_details?.first_name || 'Utilisateur',
        last_name: isReviewerObject 
          ? (review.reviewer as any).last_name 
          : review.reviewer_details?.last_name || `#${review.reviewer}`,
        email: isReviewerObject 
          ? (review.reviewer as any).email 
          : review.reviewer_details?.email || 'Email non disponible'
      },
      reviewed: {
        first_name: isReviewedObject 
          ? (review.reviewed as any).first_name 
          : review.reviewed_details?.first_name || 'Utilisateur',
        last_name: isReviewedObject 
          ? (review.reviewed as any).last_name 
          : review.reviewed_details?.last_name || `#${review.reviewed}`,
        email: isReviewedObject 
          ? (review.reviewed as any).email 
          : review.reviewed_details?.email || 'Email non disponible'
      }
    };
  };

  const handleModerationConfirm = () => {
    onModerate(moderationDialog.reviewId, moderationDialog.action, moderationReason);
    setModerationDialog({ open: false, reviewId: 0, action: 'hide' });
    setModerationReason('');
  };

  return (
    <>
      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selectedReviews.length === reviews.length && reviews.length > 0}
                  onCheckedChange={onSelectAll}
                />
              </TableHead>
              <TableHead>Auteur</TableHead>
              <TableHead>Destinataire</TableHead>
              <TableHead>Note</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="max-w-xs">Commentaire</TableHead>
              <TableHead>Interactions</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.map((review) => {
              const users = getUserDetails(review);
              return (
              <TableRow 
                key={review.id} 
                className={cn(review.is_hidden && 'opacity-50 bg-muted/30')}
              >
                <TableCell>
                  <Checkbox
                    checked={selectedReviews.includes(review.id)}
                    onCheckedChange={() => onSelectReview(review.id)}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                      <span className="font-medium">
                        {users.reviewer.first_name} {users.reviewer.last_name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {users.reviewer.email}
                      </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {users.reviewed.first_name} {users.reviewed.last_name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {users.reviewed.email}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <StarRating rating={review.rating} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant="outline" 
                      className={cn('text-xs', reviewTypeColors[review.review_type])}
                    >
                      {reviewTypeLabels[review.review_type]}
                    </Badge>
                    {review.is_verified_purchase && (
                      <BadgeCheck className="h-4 w-4 text-success" />
                    )}
                  </div>
                </TableCell>
                <TableCell className="max-w-xs">
                  <div className="space-y-1">
                    <p className="text-sm line-clamp-2">{review.comment}</p>
                    {review.seller_reply && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MessageSquare className="h-3 w-3" />
                        <span>Réponse du vendeur</span>
                      </div>
                    )}
                    {review.is_edited && (
                      <span className="text-xs text-muted-foreground">(modifié)</span>
                    )}
                    {review.is_hidden && (
                      <Badge variant="destructive" className="text-xs">
                        Masqué
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="flex items-center gap-1 text-success">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>{review.helpful_count}</span>
                    </div>
                    <div className="flex items-center gap-1 text-destructive">
                      <ThumbsDown className="h-3.5 w-3.5" />
                      <span>{review.not_helpful_count}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatDate(review.created_at)}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onViewDetails(review)}>
                        <Eye className="h-4 w-4 mr-2" />
                        Voir les détails
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {review.is_hidden ? (
                        <DropdownMenuItem 
                          onClick={() => onModerate(review.id, 'unhide')}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Restaurer
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem 
                          onClick={() => setModerationDialog({ 
                            open: true, 
                            reviewId: review.id, 
                            action: 'hide' 
                          })}
                        >
                          <EyeOff className="h-4 w-4 mr-2" />
                          Masquer
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => setModerationDialog({ 
                          open: true, 
                          reviewId: review.id, 
                          action: 'delete' 
                        })}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
    })}
          </TableBody>
        </Table>
      </div>

      {/* Moderation Dialog */}
      <Dialog open={moderationDialog.open} onOpenChange={(open) => setModerationDialog({ ...moderationDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {moderationDialog.action === 'delete' ? 'Supprimer l\'avis' : 'Masquer l\'avis'}
            </DialogTitle>
            <DialogDescription>
              {moderationDialog.action === 'delete' 
                ? 'Cette action est irréversible. L\'avis sera définitivement supprimé.'
                : 'L\'avis sera masqué mais pourra être restauré ultérieurement.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Textarea
              placeholder="Raison de la modération (optionnel)"
              value={moderationReason}
              onChange={(e) => setModerationReason(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModerationDialog({ ...moderationDialog, open: false })}>
              Annuler
            </Button>
            <Button 
              variant={moderationDialog.action === 'delete' ? 'destructive' : 'default'}
              onClick={handleModerationConfirm}
            >
              {moderationDialog.action === 'delete' ? 'Supprimer' : 'Masquer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}