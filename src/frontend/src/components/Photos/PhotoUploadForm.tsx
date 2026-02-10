import { useState, useRef } from 'react';
import { useUploadPhoto, useGetCallerUserProfile } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Upload, X } from 'lucide-react';

interface PhotoUploadFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

export default function PhotoUploadForm({ onSuccess, onCancel }: PhotoUploadFormProps) {
  const { data: userProfile } = useGetCallerUserProfile();
  const uploadPhoto = useUploadPhoto();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (file.size > MAX_FILE_SIZE) {
      setError(`File size must be less than ${MAX_FILE_SIZE / 1024 / 1024}MB`);
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || !selectedFile) return;

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const imageData = new Uint8Array(arrayBuffer);

      await uploadPhoto.mutateAsync({
        uploaderName: userProfile.name,
        caption: caption.trim(),
        imageData,
      });

      handleClearFile();
      onSuccess();
    } catch (error) {
      console.error('Failed to upload photo:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Photo</CardTitle>
        <CardDescription>Share a special moment with your family</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="photo">Photo (max {MAX_FILE_SIZE / 1024 / 1024}MB) *</Label>
            <Input
              ref={fileInputRef}
              id="photo"
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              required
            />
          </div>

          {previewUrl && (
            <div className="relative">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-64 object-cover rounded-lg"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2"
                onClick={handleClearFile}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="caption">Caption (optional)</Label>
            <Input
              id="caption"
              placeholder="Add a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
          </div>

          {(error || uploadPhoto.isError) && (
            <Alert variant="destructive">
              <AlertDescription>
                {error || 'Failed to upload photo. Please try again.'}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={!selectedFile || uploadPhoto.isPending}
              className="flex-1"
            >
              <Upload className="w-4 h-4 mr-2" />
              {uploadPhoto.isPending ? 'Uploading...' : 'Upload Photo'}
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
