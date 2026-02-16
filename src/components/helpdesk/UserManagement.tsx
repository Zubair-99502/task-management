import React, { useState, useMemo } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import {
  Search, Shield, ShieldCheck, User, UserCog, MoreHorizontal,
  CheckCircle2, XCircle, ArrowLeft, RefreshCw, Loader2
} from 'lucide-react';

const UserManagement: React.FC = () => {
  const { users, updateUserRole, toggleUserActive, user: currentUser, setCurrentPage, usersLoading, refreshUsers } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    let result = [...users];
    if (searchQuery) { const q = searchQuery.toLowerCase(); result = result.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)); }
    if (filterRole !== 'all') result = result.filter(u => u.role === filterRole);
    return result;
  }, [users, searchQuery, filterRole]);

  const roleIcon: Record<string, any> = { admin: ShieldCheck, agent: Shield, user: User };
  const roleColor: Record<string, string> = { admin: 'bg-purple-100 text-purple-700', agent: 'bg-blue-100 text-blue-700', user: 'bg-gray-100 text-gray-700' };
  const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const handleRoleChange = async (id: string, role: string) => {
    setUpdatingId(id);
    try { await updateUserRole(id, role); } finally { setUpdatingId(null); setEditingUser(null); }
  };

  const handleToggleActive = async (id: string) => {
    setUpdatingId(id);
    try { await toggleUserActive(id); } finally { setUpdatingId(null); setActionMenu(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => setCurrentPage('admin')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><ArrowLeft className="w-5 h-5 text-gray-500" /></button>
          <div><h2 className="text-xl font-bold text-gray-900">User Management</h2><p className="text-sm text-gray-500">{filteredUsers.length} users total</p></div>
        </div>
        <button onClick={refreshUsers} disabled={usersLoading} className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50" title="Refresh">
          <RefreshCw className={`w-4 h-4 text-gray-500 ${usersLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search users..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <select value={filterRole} onChange={e => setFilterRole(e.target.value)} className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="all">All Roles</option><option value="admin">Admin</option><option value="agent">Agent</option><option value="user">User</option>
        </select>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {['admin', 'agent', 'user'].map(role => {
          const count = users.filter(u => u.role === role).length;
          const Icon = roleIcon[role];
          return (
            <div key={role} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${roleColor[role]}`}><Icon className="w-5 h-5" /></div>
              <div><p className="text-xl font-bold text-gray-900">{count}</p><p className="text-xs text-gray-500 capitalize">{role}s</p></div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {usersLoading && users.length === 0 ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /><span className="ml-3 text-gray-500 text-sm">Loading users...</span></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">User</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Department</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Joined</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase w-16">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredUsers.map(u => {
                  const Icon = roleIcon[u.role];
                  const isUpdating = updatingId === u._id;
                  return (
                    <tr key={u._id} className={`hover:bg-gray-50/50 transition-colors ${isUpdating ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{u.name.split(' ').map(n => n[0]).join('')}</div>
                          <div><p className="text-sm font-medium text-gray-900">{u.name}</p><p className="text-xs text-gray-500">{u.email}</p></div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {editingUser === u._id ? (
                          <select value={u.role} onChange={e => handleRoleChange(u._id, e.target.value)} onBlur={() => setEditingUser(null)} autoFocus className="px-2 py-1 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                            <option value="user">User</option><option value="agent">Agent</option><option value="admin">Admin</option>
                          </select>
                        ) : (
                          <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium capitalize ${roleColor[u.role]}`}><Icon className="w-3.5 h-3.5" /> {u.role}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 hidden md:table-cell"><span className="text-sm text-gray-600">{u.department}</span></td>
                      <td className="px-4 py-3.5 hidden lg:table-cell"><span className="text-xs text-gray-500">{formatDate(u.createdAt)}</span></td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {u.isActive ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}{u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right relative">
                        <button onClick={() => setActionMenu(actionMenu === u._id ? null : u._id)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" disabled={u._id === currentUser?._id || isUpdating}>
                          {isUpdating ? <Loader2 className="w-4 h-4 animate-spin text-gray-400" /> : <MoreHorizontal className={`w-4 h-4 ${u._id === currentUser?._id ? 'text-gray-200' : 'text-gray-400'}`} />}
                        </button>
                        {actionMenu === u._id && u._id !== currentUser?._id && !isUpdating && (
                          <div className="absolute right-4 top-12 w-44 bg-white rounded-xl shadow-xl border border-gray-200 z-20 overflow-hidden">
                            <button onClick={() => { setEditingUser(u._id); setActionMenu(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"><UserCog className="w-4 h-4 text-gray-400" /> Change Role</button>
                            <button onClick={() => handleToggleActive(u._id)} className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-gray-50 ${u.isActive ? 'text-red-600' : 'text-emerald-600'}`}>
                              {u.isActive ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}{u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
