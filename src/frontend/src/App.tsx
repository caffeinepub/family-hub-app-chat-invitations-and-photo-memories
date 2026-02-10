import { useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import LoginCard from './components/Auth/LoginCard';
import ProfileSetupModal from './components/Auth/ProfileSetupModal';
import AppLayout from './components/Layout/AppLayout';

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const [activeSection, setActiveSection] = useState<'chat' | 'invitations' | 'photos'>('chat');

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginCard />;
  }

  return (
    <>
      <AppLayout activeSection={activeSection} onSectionChange={setActiveSection} />
      {showProfileSetup && <ProfileSetupModal />}
    </>
  );
}
