import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import type { ChatMessage } from '../../backend';
import { Card } from '../ui/card';
import DeleteButton from '../Moderation/DeleteButton';
import ReportDialog from '../Moderation/ReportDialog';
import { formatDistanceToNow } from 'date-fns';

interface ChatMessageItemProps {
  message: ChatMessage;
}

export default function ChatMessageItem({ message }: ChatMessageItemProps) {
  const { identity } = useInternetIdentity();
  const isAuthor = identity && message.author.toString() === identity.getPrincipal().toString();

  const timestamp = new Date(Number(message.timestamp) / 1000000);

  return (
    <Card className={`p-4 ${isAuthor ? 'bg-accent/50' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-semibold text-sm">{message.authorName}</span>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(timestamp, { addSuffix: true })}
            </span>
          </div>
          <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {isAuthor && (
            <DeleteButton
              itemId={message.id}
              itemType="chat"
              confirmMessage="Are you sure you want to delete this message?"
            />
          )}
          <ReportDialog
            itemId={message.id}
            itemType="chat"
          />
        </div>
      </div>
    </Card>
  );
}
