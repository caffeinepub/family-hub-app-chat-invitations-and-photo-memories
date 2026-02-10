import { useState } from 'react';
import { usePostChatMessage } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Send } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';

interface ChatComposerProps {
  authorName: string;
}

export default function ChatComposer({ authorName }: ChatComposerProps) {
  const [content, setContent] = useState('');
  const postMessage = usePostChatMessage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      try {
        await postMessage.mutateAsync({ authorName, content: content.trim() });
        setContent('');
      } catch (error) {
        console.error('Failed to post message:', error);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 pt-4 border-t">
      <Textarea
        placeholder="Type your message..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        className="resize-none"
      />
      {postMessage.isError && (
        <Alert variant="destructive">
          <AlertDescription>Failed to send message. Please try again.</AlertDescription>
        </Alert>
      )}
      <Button
        type="submit"
        disabled={!content.trim() || postMessage.isPending}
        className="w-full sm:w-auto"
      >
        <Send className="w-4 h-4 mr-2" />
        {postMessage.isPending ? 'Sending...' : 'Send Message'}
      </Button>
    </form>
  );
}
