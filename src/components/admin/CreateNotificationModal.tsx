import { useState } from 'react';
import { X, Send, Clock, Save } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { CreateNotificationPayload, NotificationType, NotificationPriority, NotificationTarget, Notification } from '@/types/notification';

interface CreateNotificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingNotification?: Notification | null;
  onSubmit: (payload: CreateNotificationPayload, action: 'draft' | 'send' | 'schedule') => void;
}

export function CreateNotificationModal({ 
  open, 
  onOpenChange, 
  editingNotification,
  onSubmit 
}: CreateNotificationModalProps) {
  const initialData = editingNotification?.data || {};
  
  const [title, setTitle] = useState(initialData.title || editingNotification?.content?.slice(0, 50) || '');
  const [message, setMessage] = useState(editingNotification?.content || '');
  const [type, setType] = useState<NotificationType>(editingNotification?.type || 'info');
  const [priority, setPriority] = useState<NotificationPriority>(editingNotification?.priority || 'medium');
  const [target, setTarget] = useState<NotificationTarget>(initialData.target || 'all');
  const [targetUserIds, setTargetUserIds] = useState(initialData.targetUserIds?.join(', ') || '');
  const [isScheduled, setIsScheduled] = useState(!!initialData.scheduledAt);
  const [scheduledAt, setScheduledAt] = useState(initialData.scheduledAt?.slice(0, 16) || '');
  const [hasExpiry, setHasExpiry] = useState(!!editingNotification?.expires_at);
  const [expiresAt, setExpiresAt] = useState(editingNotification?.expires_at?.slice(0, 16) || '');

  const resetForm = () => {
    setTitle('');
    setMessage('');
    setType('info');
    setPriority('medium');
    setTarget('all');
    setTargetUserIds('');
    setIsScheduled(false);
    setScheduledAt('');
    setHasExpiry(false);
    setExpiresAt('');
  };

  const handleSubmit = (action: 'draft' | 'send' | 'schedule') => {
    const payload: CreateNotificationPayload = {
      title,
      message,
      type,
      priority,
      target,
      targetUserIds: target === 'specific' ? targetUserIds.split(',').map(id => id.trim()).filter(id => id) : undefined,
      scheduledAt: isScheduled ? scheduledAt : undefined,
      expiresAt: hasExpiry ? expiresAt : undefined
    };
    onSubmit(payload, action);
    resetForm();
    onOpenChange(false);
  };

  const isValid = title.trim() && message.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingNotification ? 'Modifier la Notification' : 'Nouvelle Notification'}
          </DialogTitle>
          <DialogDescription>
            Créez et envoyez des notifications aux utilisateurs de la plateforme
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Titre */}
          <div className="space-y-2">
            <Label htmlFor="title">Titre *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titre de la notification"
            />
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Contenu de la notification..."
              rows={4}
            />
          </div>

          {/* Type et Priorité */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as NotificationType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">ℹ️ Information</SelectItem>
                  <SelectItem value="warning">⚠️ Avertissement</SelectItem>
                  <SelectItem value="success">✅ Succès</SelectItem>
                  <SelectItem value="error">❌ Erreur</SelectItem>
                  <SelectItem value="promotion">🎉 Promotion</SelectItem>
                  <SelectItem value="system">⚙️ Système</SelectItem>
                  <SelectItem value="order">📦 Commande</SelectItem>
                  <SelectItem value="payment">💰 Paiement</SelectItem>
                  <SelectItem value="user">👤 Utilisateur</SelectItem>
                  <SelectItem value="support">🎫 Support</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Priorité</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as NotificationPriority)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Basse</SelectItem>
                  <SelectItem value="medium">Moyenne</SelectItem>
                  <SelectItem value="high">Haute</SelectItem>
                  <SelectItem value="urgent">Urgente</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Cible */}
          <div className="space-y-2">
            <Label>Destinataires</Label>
            <Select value={target} onValueChange={(v) => setTarget(v as NotificationTarget)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">👥 Tous les utilisateurs</SelectItem>
                <SelectItem value="sellers">🏪 Vendeurs uniquement</SelectItem>
                <SelectItem value="buyers">🛒 Acheteurs uniquement</SelectItem>
                <SelectItem value="admins">🔐 Administrateurs</SelectItem>
                <SelectItem value="specific">🎯 Utilisateurs spécifiques</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {target === 'specific' && (
            <div className="space-y-2">
              <Label htmlFor="userIds">IDs des utilisateurs (séparés par des virgules)</Label>
              <Input
                id="userIds"
                value={targetUserIds}
                onChange={(e) => setTargetUserIds(e.target.value)}
                placeholder="1, 2, 3, 4"
              />
              <p className="text-xs text-muted-foreground">
                Entrez les IDs numériques des utilisateurs (ex: 1, 2, 3)
              </p>
            </div>
          )}

          {/* Programmation */}
          <div className="space-y-4 p-4 rounded-lg border border-border bg-muted/30">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="scheduled">Programmer l'envoi</Label>
                <p className="text-sm text-muted-foreground">Envoyer la notification plus tard</p>
              </div>
              <Switch
                id="scheduled"
                checked={isScheduled}
                onCheckedChange={setIsScheduled}
              />
            </div>

            {isScheduled && (
              <div className="space-y-2">
                <Label htmlFor="scheduledAt">Date et heure d'envoi</Label>
                <Input
                  id="scheduledAt"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Expiration */}
          <div className="space-y-4 p-4 rounded-lg border border-border bg-muted/30">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="expiry">Date d'expiration</Label>
                <p className="text-sm text-muted-foreground">La notification expirera automatiquement</p>
              </div>
              <Switch
                id="expiry"
                checked={hasExpiry}
                onCheckedChange={setHasExpiry}
              />
            </div>

            {hasExpiry && (
              <div className="space-y-2">
                <Label htmlFor="expiresAt">Expire le</Label>
                <Input
                  id="expiresAt"
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button 
            variant="secondary" 
            onClick={() => handleSubmit('draft')}
            disabled={!isValid}
          >
            <Save className="h-4 w-4 mr-2" />
            Brouillon
          </Button>
          {isScheduled ? (
            <Button 
              onClick={() => handleSubmit('schedule')}
              disabled={!isValid || !scheduledAt}
            >
              <Clock className="h-4 w-4 mr-2" />
              Programmer
            </Button>
          ) : (
            <Button 
              onClick={() => handleSubmit('send')}
              disabled={!isValid}
            >
              <Send className="h-4 w-4 mr-2" />
              Envoyer maintenant
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}