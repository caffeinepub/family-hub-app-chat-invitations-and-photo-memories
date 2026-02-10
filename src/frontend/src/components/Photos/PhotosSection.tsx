import { useState } from 'react';
import { useGetPhotos } from '../../hooks/useQueries';
import PhotoUploadForm from './PhotoUploadForm';
import PhotoGridItem from './PhotoGridItem';
import PhotoDetail from './PhotoDetail';
import AsyncState from '../States/AsyncState';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { RefreshCw, Plus } from 'lucide-react';

export default function PhotosSection() {
  const { data: photos, isLoading, isError, refetch } = useGetPhotos();
  const [showUpload, setShowUpload] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleUploaded = () => {
    setShowUpload(false);
  };

  if (selectedId) {
    return (
      <PhotoDetail
        photoId={selectedId}
        onBack={() => setSelectedId(null)}
      />
    );
  }

  if (showUpload) {
    return (
      <div className="max-w-2xl mx-auto">
        <PhotoUploadForm
          onSuccess={handleUploaded}
          onCancel={() => setShowUpload(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Family Photos</CardTitle>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4" />
            </Button>
            <Button size="sm" onClick={() => setShowUpload(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Upload Photo
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <AsyncState
            isLoading={isLoading}
            isError={isError}
            isEmpty={!photos || photos.length === 0}
            emptyMessage="No photos yet. Upload your first family memory!"
            errorMessage="Failed to load photos"
            onRetry={() => refetch()}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {photos?.map((photo) => (
                <PhotoGridItem
                  key={photo.id}
                  photo={photo}
                  onClick={() => setSelectedId(photo.id)}
                />
              ))}
            </div>
          </AsyncState>
        </CardContent>
      </Card>
    </div>
  );
}
