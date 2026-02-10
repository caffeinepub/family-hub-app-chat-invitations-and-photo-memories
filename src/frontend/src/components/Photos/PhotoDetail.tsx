import { useMemo } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetPhoto } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader } from '../ui/card';
import { ArrowLeft, User, Clock } from 'lucide-react';
import DeleteButton from '../Moderation/DeleteButton';
import ReportDialog from '../Moderation/ReportDialog';
import { format } from 'date-fns';

interface PhotoDetailProps {
  photoId: string;
  onBack: () => void;
}

export default function PhotoDetail({ photoId, onBack }: PhotoDetailProps) {
  const { identity } = useInternetIdentity();
  const { data: photo, isLoading } = useGetPhoto(photoId);

  const isUploader = identity && photo && photo.uploader.toString() === identity.getPrincipal().toString();

  const imageUrl = useMemo(() => {
    if (!photo) return null;
    const blob = new Blob([new Uint8Array(photo.imageData)], { type: 'image/jpeg' });
    return URL.createObjectURL(blob);
  }, [photo]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!photo || !imageUrl) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">Photo not found</p>
            <Button onClick={onBack} className="mt-4">Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const timestamp = new Date(Number(photo.timestamp) / 1000000);

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Photos
      </Button>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between space-y-0">
          <div className="flex-1">
            {photo.caption && (
              <h2 className="text-xl font-semibold">{photo.caption}</h2>
            )}
          </div>
          <div className="flex gap-1">
            {isUploader && (
              <DeleteButton
                itemId={photo.id}
                itemType="photo"
                confirmMessage="Are you sure you want to delete this photo?"
                onSuccess={onBack}
              />
            )}
            <ReportDialog itemId={photo.id} itemType="photo" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <img
            src={imageUrl}
            alt={photo.caption || 'Family photo'}
            className="w-full rounded-lg"
          />
          
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>{photo.uploaderName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{format(timestamp, 'MMMM d, yyyy')}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
