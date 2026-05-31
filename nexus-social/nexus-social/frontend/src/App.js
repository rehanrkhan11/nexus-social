import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import NavBar from './components/NavBar';
import AuthPage from './pages/AuthPage';
import FeedPage from './pages/FeedPage';
import ExplorePage from './pages/ExplorePage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import { Spinner, colors as C } from './components/UI';

function AppInner() {
  const { user, loading } = useAuth();
  const [view, setView] = useState('feed');
  const [profileUserId, setProfileUserId] = useState(null);

  if (loading) return (
    <div style={{ background: C.bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Spinner />
    </div>
  );

  if (!user) return <AuthPage />;

  const handleViewProfile = (userId) => {
    setProfileUserId(userId);
    setView('viewprofile');
  };

  const renderPage = () => {
    switch (view) {
      case 'feed': return <FeedPage onViewProfile={handleViewProfile} />;
      case 'explore': return <ExplorePage onViewProfile={handleViewProfile} />;
      case 'notifications': return <NotificationsPage />;
      case 'profile': return <ProfilePage onViewProfile={handleViewProfile} />;
      case 'viewprofile': return <ProfilePage userId={profileUserId} onViewProfile={handleViewProfile} />;
      default: return <FeedPage onViewProfile={handleViewProfile} />;
    }
  };

  return (
    <div style={{ background: C.bg, minHeight: '100vh' }}>
      <NavBar view={view} setView={setView} />
      <div style={{ marginLeft: 220, padding: '32px 40px', maxWidth: 700, margin: '0 auto 0 260px' }}>
        {renderPage()}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
