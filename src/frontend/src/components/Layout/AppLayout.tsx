import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '../ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { LogOut, MessageCircle, Calendar, Image as ImageIcon, Heart } from 'lucide-react';
import ChatSection from '../Chat/ChatSection';
import InvitationsSection from '../Invitations/InvitationsSection';
import PhotosSection from '../Photos/PhotosSection';

interface AppLayoutProps {
  activeSection: 'chat' | 'invitations' | 'photos';
  onSectionChange: (section: 'chat' | 'invitations' | 'photos') => void;
}

export default function AppLayout({ activeSection, onSectionChange }: AppLayoutProps) {
  const { clear } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Background texture */}
      <div 
        className="fixed inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'url(/assets/generated/scrapbook-bg.dim_1920x1080.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <img 
              src="/assets/generated/family-logo.dim_512x512.png" 
              alt="Family Hub" 
              className="w-10 h-10 rounded-lg"
            />
            <div>
              <h1 className="text-xl font-bold">Family Hub</h1>
              {userProfile && (
                <p className="text-xs text-muted-foreground">Welcome, {userProfile.name}</p>
              )}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container px-4 py-6 relative z-10">
        <Tabs value={activeSection} onValueChange={(v) => onSectionChange(v as any)} className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-6 h-auto p-1">
            <TabsTrigger value="chat" className="flex items-center gap-2 py-3">
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Chat</span>
            </TabsTrigger>
            <TabsTrigger value="invitations" className="flex items-center gap-2 py-3">
              <Calendar className="w-4 h-4" />
              <span className="hidden sm:inline">Events</span>
            </TabsTrigger>
            <TabsTrigger value="photos" className="flex items-center gap-2 py-3">
              <ImageIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Photos</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="mt-0">
            <ChatSection />
          </TabsContent>

          <TabsContent value="invitations" className="mt-0">
            <InvitationsSection />
          </TabsContent>

          <TabsContent value="photos" className="mt-0">
            <PhotosSection />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 relative z-10">
        <div className="container px-4 text-center text-sm text-muted-foreground">
          <p className="flex items-center justify-center gap-1">
            © {new Date().getFullYear()} · Built with <Heart className="w-4 h-4 fill-red-500 text-red-500" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
