import { useState } from 'react';
import { useDeleteOwnChatMessage, useDeleteOwnInvitation, useDeleteOwnPhoto } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog';
import { Trash2 } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';

interface DeleteButtonProps {
  itemId: string;
  itemType: 'chat' | 'invitation' | 'photo';
  confirmMessage: string;
  onSuccess?: () => void;
}

export default function DeleteButton({ itemId, itemType, confirmMessage, onSuccess }: DeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const deleteChatMessage = useDeleteOwnChatMessage();
  const deleteInvitation = useDeleteOwnInvitation();
  const deletePhoto = useDeleteOwnPhoto();

  const mutation = itemType === 'chat' 
    ? deleteChatMessage 
    : itemType === 'invitation' 
    ? deleteInvitation 
    : deletePhoto;

  const handleDelete = async () => {
    try {
      await mutation.mutateAsync(itemId);
      setOpen(false);
      onSuccess?.();
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Trash2 className="w-4 h-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
          <AlertDialogDescription>{confirmMessage}</AlertDialogDescription>
        </AlertDialogHeader>
        {mutation.isError && (
          <Alert variant="destructive">
            <AlertDescription>Failed to delete. Please try again.</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={mutation.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {mutation.isPending ? 'Deleting...' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
