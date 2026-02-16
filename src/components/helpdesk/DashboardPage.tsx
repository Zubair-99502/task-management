import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import {
  Ticket, AlertCircle, CheckCircle2, Clock, TrendingUp, TrendingDown,
  ArrowUpRight, BarChart3, Users, Zap, RefreshCw
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const SkeletonCard = () => (
  <div className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse">
    <div className="flex items-start justify-between">
      <div>
        <div className="h-4 w-24 bg-gray-200 rounded mb-2" />
        <div className="h-8 w-16 bg-gray-200 rounded" />
      </div>
      <div className="w-12 h-12 bg-gray-200 rounded-xl" />
    </div>
    <div className="h-3 w-32 bg-gray-100 rounded mt-3" />
  </div>
);

const DashboardPage: React.FC = () => {
  const { tickets, users, setCurrentPage, setSelectedTicket, user, ticketsLoading, refreshTickets, apiMode } = useAppContext();

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in-progress').length,
    pending: tickets.filter(t => t.status === 'pending').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    closed: tickets.filter(t => t.status === 'closed').length,
    critical: tickets.filter(t => t.priority === 'critical').length,
    high: tickets.filter(t => t.priority === 'high').length,
  };

  const statCards = [
    { label: 'Total Tickets', value: stats.total, icon: Ticket, color: 'from-blue-500 to-blue-600', change: '+12%', up: true },
    { label: 'Open Tickets', value: stats.open, icon: AlertCircle, color: 'from-amber-500 to-orange-500', change: '+5%', up: true },
    { label: 'In Progress', value: stats.inProgress, icon: Clock, color: 'from-indigo-500 to-purple-500', change: '-3%', up: false },
    { label: 'Resolved', value: stats.resolved + stats.closed, icon: CheckCircle2, color: 'from-emerald-500 to-green-500', change: '+18%', up: true },
  ];

  const categoryData = [
    { name: 'Hardware', count: tickets.filter(t => t.category === 'Hardware').length },
    { name: 'Software', count: tickets.filter(t => t.category === 'Software').length },
    { name: 'Network', count: tickets.filter(t => t.category === 'Network').length },
    { name: 'Email', count: tickets.filter(t => t.category === 'Email').length },
    { name: 'Security', count: tickets.filter(t => t.category === 'Security').length },
    { name: 'Database', count: tickets.filter(t => t.category === 'Database').length },
    { name: 'Access', count: tickets.filter(t => t.category === 'Account Access').length },
    { name: 'Other', count: tickets.filter(t => t.category === 'Other').length },
  ].filter(d => d.count > 0);

  const statusPieData = [
    { name: 'Open', value: stats.open, color: '#f59e0b' },
    { name: 'In Progress', value: stats.inProgress, color: '#6366f1' },
    { name: 'Pending', value: stats.pending, color: '#8b5cf6' },
    { name: 'Resolved', value: stats.resolved, color: '#10b981' },
    { name: 'Closed', value: stats.closed, color: '#6b7280' },
  ].filter(d => d.value > 0);

  const weeklyData = [
    { day: 'Mon', tickets: 8 }, { day: 'Tue', tickets: 12 }, { day: 'Wed', tickets: 6 },
    { day: 'Thu', tickets: 15 }, { day: 'Fri', tickets: 10 }, { day: 'Sat', tickets: 3 }, { day: 'Sun', tickets: 2 },
  ];

  const recentTickets = [...tickets].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6);

  const priorityColor: Record<string, string> = { critical: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700', medium: 'bg-yellow-100 text-yellow-700', low: 'bg-green-100 text-green-700' };
  const statusColor: Record<string, string> = { open: 'bg-amber-100 text-amber-700', 'in-progress': 'bg-indigo-100 text-indigo-700', pending: 'bg-purple-100 text-purple-700', resolved: 'bg-emerald-100 text-emerald-700', closed: 'bg-gray-100 text-gray-700' };
  const timeAgo = (date: string) => { const h = Math.floor((Date.now() - new Date(date).getTime()) / 3600000); if (h < 1) return 'Just now'; if (h < 24) return `${h}h ago`; return `${Math.floor(h / 24)}d ago`; };

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute right-20 bottom-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-1">Welcome back, {user?.name?.split(' ')[0]}!</h1>
              <p className="text-blue-100 text-sm">Here's what's happening with your helpdesk today.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] px-2 py-1 rounded-full font-semibold ${apiMode === 'live' ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30' : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'}`}>
                {apiMode === 'live' ? 'LIVE' : 'DEMO'}
              </span>
              <button onClick={refreshTickets} disabled={ticketsLoading} className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50" title="Refresh data">
                <RefreshCw className={`w-4 h-4 ${ticketsLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => setCurrentPage('create-ticket')} className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 transition-colors">
              New Ticket
            </button>
            <button onClick={() => setCurrentPage('tickets')} className="bg-white/10 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-white/20 transition-colors border border-white/20">
              View All Tickets
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ticketsLoading && tickets.length === 0
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : statCards.map((card, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-lg transition-shadow duration-200 cursor-pointer" onClick={() => setCurrentPage('tickets')}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500 font-medium">{card.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg`}>
                  <card.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-3">
                {card.up ? <TrendingUp className="w-4 h-4 text-emerald-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
                <span className={`text-xs font-semibold ${card.up ? 'text-emerald-600' : 'text-red-600'}`}>{card.change}</span>
                <span className="text-xs text-gray-400 ml-1">vs last week</span>
              </div>
            </div>
          ))
        }
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-900">Tickets by Category</h3>
              <p className="text-xs text-gray-500 mt-1">Distribution across departments</p>
            </div>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          {ticketsLoading && tickets.length === 0 ? (
            <div className="h-[250px] flex items-center justify-center"><div className="w-8 h-8 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">Status Overview</h3>
              <p className="text-xs text-gray-500 mt-1">Current ticket distribution</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={statusPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                {statusPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {statusPieData.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-gray-600">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Trend + Recent Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-1">Weekly Trend</h3>
          <p className="text-xs text-gray-500 mb-4">Tickets created this week</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
              <Line type="monotone" dataKey="tickets" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">Recent Tickets</h3>
              <p className="text-xs text-gray-500 mt-1">Latest support requests</p>
            </div>
            <button onClick={() => setCurrentPage('tickets')} className="text-sm text-blue-600 font-medium hover:text-blue-700 flex items-center gap-1">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {ticketsLoading && tickets.length === 0 ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse flex items-center gap-4 p-3">
                <div className="flex-1"><div className="h-3 bg-gray-200 rounded w-1/4 mb-2" /><div className="h-4 bg-gray-200 rounded w-3/4 mb-1" /><div className="h-3 bg-gray-100 rounded w-1/3" /></div>
                <div className="h-6 w-20 bg-gray-200 rounded-full" />
              </div>
            ))}</div>
          ) : (
            <div className="space-y-3">
              {recentTickets.map(ticket => (
                <button key={ticket._id} onClick={() => { setSelectedTicket(ticket); setCurrentPage('ticket-detail'); }} className="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors text-left group">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-gray-400">{ticket.ticketId}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${priorityColor[ticket.priority]}`}>{ticket.priority}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">{ticket.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{ticket.createdBy.name} - {timeAgo(ticket.createdAt)}</p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${statusColor[ticket.status]}`}>{ticket.status.replace('-', ' ')}</span>
                </button>
              ))}
              {recentTickets.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No tickets yet. Create your first one!</p>}
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Critical Issues', value: stats.critical, icon: Zap, color: 'text-red-600 bg-red-50' },
          { label: 'High Priority', value: stats.high, icon: AlertCircle, color: 'text-orange-600 bg-orange-50' },
          { label: 'Active Agents', value: users.filter(u => u.role !== 'user' && u.isActive).length, icon: Users, color: 'text-blue-600 bg-blue-50' },
          { label: 'Pending Review', value: stats.pending, icon: Clock, color: 'text-purple-600 bg-purple-50' },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.color}`}><item.icon className="w-5 h-5" /></div>
            <div><p className="text-xl font-bold text-gray-900">{item.value}</p><p className="text-xs text-gray-500">{item.label}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
