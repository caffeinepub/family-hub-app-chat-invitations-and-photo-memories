import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetInvitation } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { ArrowLeft, Calendar, MapPin, Clock, User } from 'lucide-react';
import DeleteButton from '../Moderation/DeleteButton';
import ReportDialog from '../Moderation/ReportDialog';
import { format } from 'date-fns';

interface InvitationDetailProps {
  invitationId: string;
  onBack: () => void;
}

export default function InvitationDetail({ invitationId, onBack }: InvitationDetailProps) {
  const { identity } = useInternetIdentity();
  const { data: invitation, isLoading } = useGetInvitation(invitationId);

  const isCreator = identity && invitation && invitation.creator.toString() === identity.getPrincipal().toString();

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">Event not found</p>
            <Button onClick={onBack} className="mt-4">Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const eventDate = new Date(invitation.dateTime);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Events
      </Button>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between space-y-0">
          <div className="flex-1">
            <CardTitle className="text-2xl mb-2">{invitation.title}</CardTitle>
          </div>
          <div className="flex gap-1">
            {isCreator && (
              <DeleteButton
                itemId={invitation.id}
                itemType="invitation"
                confirmMessage="Are you sure you want to delete this event?"
                onSuccess={onBack}
              />
            )}
            <ReportDialog itemId={invitation.id} itemType="invitation" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Date & Time</p>
                <p className="text-sm text-muted-foreground">
                  {format(eventDate, 'EEEE, MMMM d, yyyy')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {format(eventDate, 'h:mm a')}
                </p>
              </div>
            </div>

            {invitation.location && (
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium">Location</p>
                  <p className="text-sm text-muted-foreground">{invitation.location}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Organized by</p>
                <p className="text-sm text-muted-foreground">{invitation.creatorName}</p>
              </div>
            </div>
          </div>

          {invitation.description && (
            <div className="pt-4 border-t">
              <h3 className="font-semibold mb-2">Details</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{invitation.description}</p>
            </div>
          )}

          {invitation.rsvpNotes && (
            <div className="pt-4 border-t">
              <h3 className="font-semibold mb-2">RSVP Information</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{invitation.rsvpNotes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
