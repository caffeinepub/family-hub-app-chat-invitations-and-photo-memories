import { useState, useEffect, useRef } from 'react';
import { useGetChatMessages } from '../../hooks/useQueries';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import ChatComposer from './ChatComposer';
import ChatMessageItem from './ChatMessageItem';
import AsyncState from '../States/AsyncState';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { RefreshCw } from 'lucide-react';

export default function ChatSection() {
  const { data: messages, isLoading, isError, refetch } = useGetChatMessages();
  const { data: userProfile } = useGetCallerUserProfile();
  const [displayCount, setDisplayCount] = useState(20);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (messages && messages.length > 0) {
      scrollToBottom();
    }
  }, [messages?.length]);

  const displayedMessages = messages ? [...messages].reverse().slice(0, displayCount) : [];
  const hasMore = messages && messages.length > displayCount;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Family Chat</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <AsyncState
            isLoading={isLoading}
            isError={isError}
            isEmpty={!messages || messages.length === 0}
            emptyMessage="No messages yet. Start the conversation!"
            errorMessage="Failed to load messages"
            onRetry={() => refetch()}
          >
            <div className="space-y-4">
              {hasMore && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDisplayCount(prev => prev + 20)}
                  className="w-full"
                >
                  Load more messages
                </Button>
              )}
              <div className="space-y-3">
                {displayedMessages.map((message) => (
                  <ChatMessageItem key={message.id} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>
          </AsyncState>

          {userProfile && <ChatComposer authorName={userProfile.name} />}
        </CardContent>
      </Card>
    </div>
  );
}
