import { useMemo } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import type { Photo } from '../../backend';
import { Card } from '../ui/card';
import DeleteButton from '../Moderation/DeleteButton';
import ReportDialog from '../Moderation/ReportDialog';
import { formatDistanceToNow } from 'date-fns';

interface PhotoGridItemProps {
  photo: Photo;
  onClick: () => void;
}

export default function PhotoGridItem({ photo, onClick }: PhotoGridItemProps) {
  const { identity } = useInternetIdentity();
  const isUploader = identity && photo.uploader.toString() === identity.getPrincipal().toString();

  const imageUrl = useMemo(() => {
    const blob = new Blob([new Uint8Array(photo.imageData)], { type: 'image/jpeg' });
    return URL.createObjectURL(blob);
  }, [photo.imageData]);

  const timestamp = new Date(Number(photo.timestamp) / 1000000);

  return (
    <Card className="overflow-hidden group cursor-pointer" onClick={onClick}>
      <div className="relative aspect-square">
        <img
          src={imageUrl}
          alt={photo.caption || 'Family photo'}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
        />
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isUploader && (
            <div onClick={(e) => e.stopPropagation()}>
              <DeleteButton
                itemId={photo.id}
                itemType="photo"
                confirmMessage="Are you sure you want to delete this photo?"
              />
            </div>
          )}
          <div onClick={(e) => e.stopPropagation()}>
            <ReportDialog itemId={photo.id} itemType="photo" />
          </div>
        </div>
      </div>
      <div className="p-3">
        {photo.caption && (
          <p className="text-sm font-medium mb-1 line-clamp-2">{photo.caption}</p>
        )}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{photo.uploaderName}</span>
          <span>{formatDistanceToNow(timestamp, { addSuffix: true })}</span>
        </div>
      </div>
    </Card>
  );
}
