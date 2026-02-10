import { useState } from 'react';
import { useGetInvitations } from '../../hooks/useQueries';
import InvitationForm from './InvitationForm';
import InvitationDetail from './InvitationDetail';
import AsyncState from '../States/AsyncState';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { RefreshCw, Plus, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function InvitationsSection() {
  const { data: invitations, isLoading, isError, refetch } = useGetInvitations();
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleCreated = (invitation: any) => {
    setShowForm(false);
    setSelectedId(invitation.id);
  };

  if (selectedId) {
    return (
      <InvitationDetail
        invitationId={selectedId}
        onBack={() => setSelectedId(null)}
      />
    );
  }

  if (showForm) {
    return (
      <div className="max-w-2xl mx-auto">
        <InvitationForm
          onSuccess={handleCreated}
          onCancel={() => setShowForm(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Family Events</CardTitle>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4" />
            </Button>
            <Button size="sm" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Event
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <AsyncState
            isLoading={isLoading}
            isError={isError}
            isEmpty={!invitations || invitations.length === 0}
            emptyMessage="No events yet. Create your first family event!"
            errorMessage="Failed to load events"
            onRetry={() => refetch()}
          >
            <div className="space-y-3">
              {invitations?.map((invitation) => {
                const eventDate = new Date(invitation.dateTime);
                const isPast = eventDate < new Date();
                
                return (
                  <Card
                    key={invitation.id}
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => setSelectedId(invitation.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-16 h-16 bg-primary/10 rounded-lg flex flex-col items-center justify-center">
                          <Calendar className="w-6 h-6 text-primary mb-1" />
                          <span className="text-xs font-semibold">
                            {eventDate.getDate()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg mb-1">{invitation.title}</h3>
                          {invitation.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                              {invitation.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                            <span className={isPast ? 'text-muted-foreground' : 'text-primary font-medium'}>
                              {isPast ? 'Past event' : formatDistanceToNow(eventDate, { addSuffix: true })}
                            </span>
                            {invitation.location && (
                              <span>📍 {invitation.location}</span>
                            )}
                            <span>by {invitation.creatorName}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </AsyncState>
        </CardContent>
      </Card>
    </div>
  );
}
