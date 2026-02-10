import { useState } from 'react';
import { useCreateInvitation, useGetCallerUserProfile } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';

interface InvitationFormProps {
  onSuccess: (invitation: any) => void;
  onCancel: () => void;
}

export default function InvitationForm({ onSuccess, onCancel }: InvitationFormProps) {
  const { data: userProfile } = useGetCallerUserProfile();
  const createInvitation = useCreateInvitation();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [location, setLocation] = useState('');
  const [rsvpNotes, setRsvpNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || !title.trim() || !dateTime) return;

    try {
      const invitation = await createInvitation.mutateAsync({
        creatorName: userProfile.name,
        title: title.trim(),
        description: description.trim(),
        dateTime,
        location: location.trim(),
        rsvpNotes: rsvpNotes.trim(),
      });
      onSuccess(invitation);
    } catch (error) {
      console.error('Failed to create invitation:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Event</CardTitle>
        <CardDescription>Plan a family gathering or special occasion</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Event Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Family Dinner, Birthday Party"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateTime">Date & Time *</Label>
            <Input
              id="dateTime"
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="e.g., Home, Restaurant name"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Add details about the event..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rsvpNotes">RSVP Notes</Label>
            <Textarea
              id="rsvpNotes"
              placeholder="e.g., Please confirm by Friday"
              value={rsvpNotes}
              onChange={(e) => setRsvpNotes(e.target.value)}
              rows={2}
            />
          </div>

          {createInvitation.isError && (
            <Alert variant="destructive">
              <AlertDescription>Failed to create event. Please try again.</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={!title.trim() || !dateTime || createInvitation.isPending}
              className="flex-1"
            >
              {createInvitation.isPending ? 'Creating...' : 'Create Event'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
