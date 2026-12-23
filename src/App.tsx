import { EtonProvider, useEton } from './context/EtonContext';
import { PublicSite } from './components/PublicSite';
import { PortalLayout } from './components/portal/PortalLayout';
import { AuthModal } from './components/AuthModal';

function AppShell() {
  const { viewMode, currentUser } = useEton();

  return (
    <>
      {viewMode === 'portal' && currentUser ? <PortalLayout /> : <PublicSite />}
      <AuthModal />
    </>
  );
}

export default function App() {
  return (
    <EtonProvider>
      <AppShell />
    </EtonProvider>
  );
}
