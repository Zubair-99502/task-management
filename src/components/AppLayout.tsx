import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import LoginPage from '@/components/helpdesk/LoginPage';
import SignupPage from '@/components/helpdesk/SignupPage';
import Sidebar from '@/components/helpdesk/Sidebar';
import Header from '@/components/helpdesk/Header';
import DashboardPage from '@/components/helpdesk/DashboardPage';
import TicketListPage from '@/components/helpdesk/TicketListPage';
import CreateTicketPage from '@/components/helpdesk/CreateTicketPage';
import TicketDetailPage from '@/components/helpdesk/TicketDetailPage';
import AdminPanel from '@/components/helpdesk/AdminPanel';
import UserManagement from '@/components/helpdesk/UserManagement';
import SettingsPage from '@/components/helpdesk/SettingsPage';
import { Headphones } from 'lucide-react';

const AppLayout: React.FC = () => {
  const { isAuthenticated, currentPage, sidebarOpen, globalLoading } = useAppContext();

  // Global loading screen while checking session
  if (globalLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-blue-500/30">
            <Headphones className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white mb-2">HelpDesk Pro</h1>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <p className="text-blue-300/60 text-xs mt-3">Initializing...</p>
        </div>
      </div>
    );
  }

  // Auth pages - full screen
  if (!isAuthenticated) {
    if (currentPage === 'signup') return <SignupPage />;
    return <LoginPage />;
  }

  // Render the current page content
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'tickets':
        return <TicketListPage />;
      case 'create-ticket':
        return <CreateTicketPage />;
      case 'ticket-detail':
        return <TicketDetailPage />;
      case 'admin':
        return <AdminPanel />;
      case 'admin-users':
        return <UserManagement />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/80">
      <Sidebar />
      <Header />
      <main
        className={`pt-16 min-h-screen transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-20'
        }`}
      >
        <div className="p-6">
          {renderPage()}
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
