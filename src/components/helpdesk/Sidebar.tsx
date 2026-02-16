import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import {
  LayoutDashboard, Ticket, PlusCircle, Users, Settings, Shield,
  ChevronLeft, ChevronRight, Headphones, BarChart3, LogOut
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const { sidebarOpen, toggleSidebar, currentPage, setCurrentPage, user, logout } = useAppContext();

  const mainNav = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tickets' as const, label: 'Tickets', icon: Ticket },
    { id: 'create-ticket' as const, label: 'New Ticket', icon: PlusCircle },
  ];

  const adminNav = [
    { id: 'admin' as const, label: 'Analytics', icon: BarChart3 },
    { id: 'admin-users' as const, label: 'User Management', icon: Users },
  ];

  const bottomNav = [
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  const isAdmin = user?.role === 'admin';
  const isAgent = user?.role === 'agent';

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-slate-900 text-white z-40 transition-all duration-300 flex flex-col ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-slate-700/50">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <Headphones className="w-5 h-5 text-white" />
          </div>
          {sidebarOpen && (
            <div className="min-w-0">
              <h1 className="font-bold text-lg leading-tight truncate">HelpDesk</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">Pro Edition</p>
            </div>
          )}
        </div>
      </div>

      {/* Toggle button */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center hover:bg-slate-600 transition-colors border border-slate-600 z-50"
      >
        {sidebarOpen ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>

      {/* Main Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className={`text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2 ${sidebarOpen ? 'px-3' : 'text-center'}`}>
          {sidebarOpen ? 'Main Menu' : '---'}
        </div>
        {mainNav.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
              currentPage === item.id
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            } ${!sidebarOpen ? 'justify-center' : ''}`}
            title={!sidebarOpen ? item.label : undefined}
          >
            <item.icon className={`w-5 h-5 flex-shrink-0 ${currentPage === item.id ? 'text-blue-400' : 'text-slate-400 group-hover:text-white'}`} />
            {sidebarOpen && <span className="text-sm font-medium truncate">{item.label}</span>}
          </button>
        ))}

        {(isAdmin || isAgent) && (
          <>
            <div className={`text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-6 mb-2 ${sidebarOpen ? 'px-3' : 'text-center'}`}>
              {sidebarOpen ? 'Administration' : '---'}
            </div>
            {adminNav.map(item => (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                  currentPage === item.id
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                } ${!sidebarOpen ? 'justify-center' : ''}`}
                title={!sidebarOpen ? item.label : undefined}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${currentPage === item.id ? 'text-blue-400' : 'text-slate-400 group-hover:text-white'}`} />
                {sidebarOpen && <span className="text-sm font-medium truncate">{item.label}</span>}
              </button>
            ))}
          </>
        )}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-slate-700/50 p-3 space-y-1">
        {bottomNav.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-slate-300 hover:bg-slate-800 hover:text-white ${!sidebarOpen ? 'justify-center' : ''}`}
            title={!sidebarOpen ? item.label : undefined}
          >
            <item.icon className="w-5 h-5 flex-shrink-0 text-slate-400" />
            {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
          </button>
        ))}
        <button
          onClick={logout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-red-400 hover:bg-red-500/10 hover:text-red-300 ${!sidebarOpen ? 'justify-center' : ''}`}
          title={!sidebarOpen ? 'Logout' : undefined}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
        </button>

        {/* User info */}
        {user && sidebarOpen && (
          <div className="mt-2 px-3 py-3 bg-slate-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-xs font-bold">
                {user.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-[10px] text-slate-400 capitalize">{user.role} - {user.department}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
