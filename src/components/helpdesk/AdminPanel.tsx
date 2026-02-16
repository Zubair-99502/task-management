import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import {
  TrendingUp, Clock, CheckCircle2, AlertCircle, Users, Ticket,
  BarChart3, ArrowUpRight, Zap, RefreshCw, Loader2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';

const AdminPanel: React.FC = () => {
  const { tickets, users, setCurrentPage, ticketsLoading, refreshTickets } = useAppContext();


  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in-progress').length,
    pending: tickets.filter(t => t.status === 'pending').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    closed: tickets.filter(t => t.status === 'closed').length,
    critical: tickets.filter(t => t.priority === 'critical').length,
    avgResolutionTime: '4.2 hrs',
    satisfactionRate: '94%',
  };

  const departmentData = [
    { name: 'IT', tickets: tickets.filter(t => t.department === 'IT').length },
    { name: 'Support', tickets: tickets.filter(t => t.department === 'Support').length },
    { name: 'Engineering', tickets: tickets.filter(t => t.department === 'Engineering').length },
    { name: 'Finance', tickets: tickets.filter(t => t.department === 'Finance').length },
    { name: 'HR', tickets: tickets.filter(t => t.department === 'HR').length },
    { name: 'Operations', tickets: tickets.filter(t => t.department === 'Operations').length },
  ];

  const priorityData = [
    { name: 'Critical', value: tickets.filter(t => t.priority === 'critical').length, color: '#ef4444' },
    { name: 'High', value: tickets.filter(t => t.priority === 'high').length, color: '#f97316' },
    { name: 'Medium', value: tickets.filter(t => t.priority === 'medium').length, color: '#eab308' },
    { name: 'Low', value: tickets.filter(t => t.priority === 'low').length, color: '#22c55e' },
  ];

  const monthlyTrend = [
    { month: 'Sep', created: 45, resolved: 38 },
    { month: 'Oct', created: 52, resolved: 48 },
    { month: 'Nov', created: 61, resolved: 55 },
    { month: 'Dec', created: 48, resolved: 50 },
    { month: 'Jan', created: 58, resolved: 52 },
    { month: 'Feb', created: 35, resolved: 28 },
  ];

  const agents = users.filter(u => u.role === 'agent' || u.role === 'admin');

  const agentPerformance = agents.map(agent => {
    const assigned = tickets.filter(t => t.assignedTo?._id === agent._id);
    const resolved = assigned.filter(t => t.status === 'resolved' || t.status === 'closed');
    return {
      name: agent.name,
      role: agent.role,
      department: agent.department,
      assigned: assigned.length,
      resolved: resolved.length,
      rate: assigned.length > 0 ? Math.round((resolved.length / assigned.length) * 100) : 0,
    };
  });

  const kpiCards = [
    { label: 'Total Tickets', value: stats.total, icon: Ticket, color: 'from-blue-500 to-blue-600', change: '+12%' },
    { label: 'Resolution Rate', value: `${stats.total > 0 ? Math.round(((stats.resolved + stats.closed) / stats.total) * 100) : 0}%`, icon: CheckCircle2, color: 'from-emerald-500 to-green-600', change: '+5%' },

    { label: 'Avg Resolution', value: stats.avgResolutionTime, icon: Clock, color: 'from-amber-500 to-orange-500', change: '-15%' },
    { label: 'Satisfaction', value: stats.satisfactionRate, icon: TrendingUp, color: 'from-purple-500 to-indigo-600', change: '+3%' },
    { label: 'Active Agents', value: agents.filter(a => a.isActive).length, icon: Users, color: 'from-cyan-500 to-blue-500', change: '0%' },
    { label: 'Critical Issues', value: stats.critical, icon: Zap, color: 'from-red-500 to-rose-600', change: '-8%' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Analytics & Reports</h2>
          <p className="text-sm text-gray-500">Comprehensive overview of helpdesk performance</p>
        </div>
        <button
          onClick={() => setCurrentPage('admin-users')}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Users className="w-4 h-4" /> Manage Users
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpiCards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
              <card.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
            <span className={`text-[10px] font-semibold ${card.change.startsWith('+') ? 'text-emerald-600' : card.change.startsWith('-') ? 'text-red-600' : 'text-gray-400'}`}>
              {card.change} vs last month
            </span>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-900">Monthly Trend</h3>
              <p className="text-xs text-gray-500 mt-1">Created vs Resolved tickets</p>
            </div>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
              <Legend />
              <Area type="monotone" dataKey="created" stackId="1" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
              <Area type="monotone" dataKey="resolved" stackId="2" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Department Distribution */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-900">By Department</h3>
              <p className="text-xs text-gray-500 mt-1">Ticket distribution across teams</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={departmentData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: '#94a3b8' }} width={80} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
              <Bar dataKey="tickets" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Priority + Agent Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priority Breakdown */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Priority Breakdown</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={priorityData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={4}>
                {priorityData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {priorityData.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Agent Performance */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">Agent Performance</h3>
              <p className="text-xs text-gray-500 mt-1">Resolution rates by team member</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Agent</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Department</th>
                  <th className="text-center py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Assigned</th>
                  <th className="text-center py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Resolved</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {agentPerformance.map((agent, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                          {agent.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{agent.name}</p>
                          <p className="text-[10px] text-gray-400 capitalize">{agent.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-sm text-gray-600">{agent.department}</td>
                    <td className="py-3 px-3 text-center text-sm font-medium text-gray-900">{agent.assigned}</td>
                    <td className="py-3 px-3 text-center text-sm font-medium text-emerald-600">{agent.resolved}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${agent.rate >= 70 ? 'bg-emerald-500' : agent.rate >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                            style={{ width: `${agent.rate}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-gray-700 w-10">{agent.rate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Open', value: stats.open, color: 'bg-amber-500' },
          { label: 'In Progress', value: stats.inProgress, color: 'bg-indigo-500' },
          { label: 'Pending', value: stats.pending, color: 'bg-purple-500' },
          { label: 'Resolved', value: stats.resolved, color: 'bg-emerald-500' },
          { label: 'Closed', value: stats.closed, color: 'bg-gray-500' },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setCurrentPage('tickets')}>
            <div className={`w-3 h-10 rounded-full ${item.color}`} />
            <div>
              <p className="text-xl font-bold text-gray-900">{item.value}</p>
              <p className="text-xs text-gray-500">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPanel;
