import { useState } from 'react';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import FindAndBookPage from './pages/FindAndBookPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import AdminPortalPage from './pages/AdminPortalPage';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('medislot_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('medislot_user');
    if (!saved) return 'auth';
    const parsed = JSON.parse(saved);
    return parsed.role === 'admin' ? 'admin' : 'book';
  });

  function handleAuthSuccess(token, loggedInUser) {
    localStorage.setItem('medislot_token', token);
    localStorage.setItem('medislot_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    setActiveTab(loggedInUser.role === 'admin' ? 'admin' : 'book');
  }

  function handleLogout() {
    localStorage.removeItem('medislot_token');
    localStorage.removeItem('medislot_user');
    setUser(null);
    setActiveTab('auth');
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-5">
      <Navbar
        user={user}
        activeTab={activeTab}
        onSwitchTab={setActiveTab}
        onLogout={handleLogout}
      />

      {!user && <LoginPage onAuthSuccess={handleAuthSuccess} />}
      {user?.role === 'patient' && activeTab === 'book' && (
        <FindAndBookPage user={user} />
      )}
      {user?.role === 'patient' && activeTab === 'appointments' && (
        <MyAppointmentsPage user={user} />
      )}
      {user?.role === 'admin' && <AdminPortalPage />}
    </div>
  );
}
