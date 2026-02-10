import { useState } from 'react';
import { useReportChatMessage, useReportInvitation, useReportPhoto } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Flag } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';

interface ReportDialogProps {
  itemId: string;
  itemType: 'chat' | 'invitation' | 'photo';
}

export default function ReportDialog({ itemId, itemType }: ReportDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [success, setSuccess] = useState(false);

  const reportChatMessage = useReportChatMessage();
  const reportInvitation = useReportInvitation();
  const reportPhoto = useReportPhoto();

  const mutation = itemType === 'chat' 
    ? reportChatMessage 
    : itemType === 'invitation' 
    ? reportInvitation 
    : reportPhoto;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const trimmedReason = reason.trim();
      
      if (itemType === 'chat') {
        await reportChatMessage.mutateAsync({ messageId: itemId, reason: trimmedReason });
      } else if (itemType === 'invitation') {
        await reportInvitation.mutateAsync({ invitationId: itemId, reason: trimmedReason });
      } else {
        await reportPhoto.mutateAsync({ photoId: itemId, reason: trimmedReason });
      }
      
      setSuccess(true);
      setTimeout(() => {
        setOpen(false);
        setReason('');
        setSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to report:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Flag className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report Content</DialogTitle>
          <DialogDescription>
            Help us keep the family hub safe by reporting inappropriate content.
          </DialogDescription>
        </DialogHeader>
        {success ? (
          <Alert>
            <AlertDescription>Thank you for your report. We'll review it soon.</AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Reason (optional)</Label>
              <Textarea
                id="reason"
                placeholder="Tell us why you're reporting this..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
              />
            </div>
            {mutation.isError && (
              <Alert variant="destructive">
                <AlertDescription>Failed to submit report. Please try again.</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? 'Submitting...' : 'Submit Report'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
